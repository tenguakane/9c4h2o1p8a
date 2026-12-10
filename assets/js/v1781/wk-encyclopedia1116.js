/* wk-static-js v1625: wk-encyclopedia1116 */
/* wk-static-js v1124: wk-encyclopedia1116 */


/* ============================================================
   ДАННЫЕ
   ============================================================ */

const __wkBK = JSON.parse(document.getElementById('wikiEmbeddedBackup').textContent).collections;
const characters = __wkBK.character;

const storyArcs = __wkBK.story;

const rewards = __wkBK.reward;

const fruits = __wkBK.fruit;
const hiddenFruitIds = new Set(["fruit_inu","fruit_inu2","fruit_mogu","fruit_supa","fruit_toge"]);

const usefulArticles = __wkBK.useful;

const deckCards = [];

const rewardArcOrder = ["На заре приключений", "Орандж-таун", "Деревня Сиропа", "Барати", "Арлонг Парк", "Логтаун", "Реверс Маунтин", "Виски Пик", "Литл Гарден", "Остров Драм", "Алабаста", "Джая", "Скайпия", "Лонг Ринг", "Water 7", "Эниес Лобби", "Пост-Эниес Лобби", "Триллер Барк", "Архипелаг Сабаоди", "Амазон Лили", "Разделение Мугивар", "Импел Даун", "Маринфорд", "Послевоенная", "Возвращение на Сабаоди", "Остров Рыболюдей", "Панк Хазард", "Дресс Роза", "Дзо", "Пирожный Остров", "Совет Королей", "Страна Вано", "Эггхэд"];

const rewardSagaOrder = ["Ист-Блю", "Алабаста", "Небесный Остров", "Water 7", "Триллер Барк", "Великая Война", "Остров Рыболюдей", "Дресс Роза", "Пирожный Остров", "Страна Вано", "Финальная"];

const WIKI_VERSION = String(window.__wkSiteVersion || ""); // Site revision, not encyclopedia resource revision.

// v1120: retain only DOM nodes that still exactly match fresh markup.
// Decorated/edited cards are rebuilt as before; never keep detached cards or hidden records.
const wkMarkupMemo1120 = new WeakMap();
const wkCharacterNodes1120 = new WeakMap();
function wkRenderMarkup1120(host, html) {
    if (!host) return;
    const current = host.innerHTML;
    const cached = wkMarkupMemo1120.get(host);
    if (current === html || (cached && cached.raw === html && cached.normalized === current)) return;
    const template = host.ownerDocument.createElement('template');
    template.innerHTML = html;
    const before = Array.from(host.childNodes), desired = Array.from(template.content.childNodes);
    const key = n => n.nodeType === 1 ? 'e:' + n.outerHTML : n.nodeType + ':' + n.nodeValue;
    const pool = new Map();
    for (const node of before) {
        const k = key(node); let bucket = pool.get(k);
        if (!bucket) pool.set(k, bucket = []);
        bucket.push(node);
    }
    const keep = new Set();
    const next = desired.map(node => {
        const bucket = pool.get(key(node));
        if (!bucket || !bucket.length) return node;
        const i = bucket.findIndex(old => old.isEqualNode(node));
        if (i < 0) return node;
        const old = bucket.splice(i, 1)[0]; keep.add(old); return old;
    });
    if (!keep.size) {
        host.replaceChildren(template.content);
    } else {
        // Remove obsolete nodes first, then move only when their position actually changes.
        for (const node of before) if (!keep.has(node)) node.remove();
        let cursor = host.firstChild;
        for (const node of next) {
            if (node === cursor) cursor = cursor.nextSibling;
            else host.insertBefore(node, cursor);
        }
    }
    if (html.length <= 250000) wkMarkupMemo1120.set(host, {raw:html, normalized:host.innerHTML});
    else wkMarkupMemo1120.delete(host);
}
// Competition ranks are local to a page except a tie crossing its first boundary.
function wkRewardPlaces1120(list, start, count) {
    if (!count) return [];
    const value = i => Number(list[i].reward) || 0;
    let previous = value(start), first = start;
    while (first > 0 && value(first - 1) === previous) first--;
    let place = first + 1;
    const result = [place];
    for (let i = start + 1; i < start + count; i++) {
        const reward = value(i);
        if (reward !== previous) { previous = reward; place = i + 1; }
        result.push(place);
    }
    return result;
}


// v1119: cache only pure text matching, never visibility or the filtered records.
const wkSearchMemo1119 = new WeakMap();
const wkStatusMemo1119 = new Map();
function wkMatch1119(record, slot, fields, query) {
    const compute = () => fields.filter(Boolean).join(' ').toLowerCase();
    if (!record || typeof record !== 'object' || fields.some(v => v != null && !['string','number','boolean','undefined'].includes(typeof v)) || fields.some(v => typeof v === 'string' && v.length > 12000)) return compute().includes(query);
    let slots = wkSearchMemo1119.get(record);
    if (!slots) { slots = Object.create(null); wkSearchMemo1119.set(record, slots); }
    let entry = slots[slot];
    if (!entry || entry.fields.length !== fields.length || fields.some((v,i) => v !== entry.fields[i])) {
        entry = slots[slot] = {fields:fields.slice(), text:compute(), query:null, match:false};
    }
    if (entry.query !== query) {
        // A longer query beginning with a failed query cannot match the same text.
        entry.match = entry.query !== null && !entry.match && query.startsWith(entry.query) ? false : entry.text.includes(query);
        entry.query = query;
    }
    return entry.match;
}


/* ============================================================
   HTML-БЕЗОПАСНОСТЬ
   ============================================================ */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}

function escapeAttribute(value) {

    return escapeHTML(value);

}

/* ============================================================
   КАРТА ПЕРСОНАЖЕЙ
   ============================================================ */

const characterMap = Object.create(null);

characters.forEach(
    character => {

        characterMap[
            character.id
        ] = character;

    }
);

const usefulArticleMap = Object.create(null);

usefulArticles.forEach(
    article => {

        usefulArticleMap[
            article.id
        ] = article;

    }
);

/* Stable, collision-resistant identities for named color variables/classes. */
function wikiAccentNameSuffix(value) {
    const normalized = String(value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru');
    const transliteration = {
        "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"yo","ж":"zh","з":"z","и":"i","й":"y",
        "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f",
        "х":"kh","ц":"ts","ч":"ch","ш":"sh","щ":"shch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya"
    };
    const slug = Array.from(normalized).map(ch => transliteration[ch] ?? (/[a-z0-9]/.test(ch) ? ch : '-'))
        .join('').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'item';
    let hash = 2166136261;
    for (let i = 0; i < normalized.length; i++) hash = Math.imul(hash ^ normalized.charCodeAt(i), 16777619);
    return `${slug}-${(hash >>> 0).toString(36)}`;
}

function wikiNamedAccentVariable(namespace, value) {
    return `--${namespace}-accent-${wikiAccentNameSuffix(value)}`;
}

const usefulTypePalettes = [
    { accent: "#a78bfa", soft: "rgba(167,139,250,.11)", start: "#241f35" },
    { accent: "#60a5fa", soft: "rgba(96,165,250,.11)", start: "#1d2a3d" },
    { accent: "#34d399", soft: "rgba(52,211,153,.11)", start: "#19352f" },
    { accent: "#fb923c", soft: "rgba(251,146,60,.11)", start: "#36271d" },
    { accent: "#f472b6", soft: "rgba(244,114,182,.11)", start: "#35212d" },
    { accent: "#22d3ee", soft: "rgba(34,211,238,.11)", start: "#19333a" },
    { accent: "#f4cf74", soft: "rgba(244,207,116,.11)", start: "#332c1d" },
    { accent: "#5eead4", soft: "rgba(94,234,212,.11)", start: "#193430" },
    { accent: "#fb7185", soft: "rgba(251,113,133,.11)", start: "#351f28" },
    { accent: "#c084fc", soft: "rgba(192,132,252,.11)", start: "#2c2137" },
    { accent: "#38bdf8", soft: "rgba(56,189,248,.11)", start: "#1d2f3c" },
    { accent: "#facc15", soft: "rgba(250,204,21,.11)", start: "#342d1b" }
];

function getUsefulTypes(type) {
    if (!type || type === "Нет") return [];
    const rawValues = Array.isArray(type) ? type : String(type).split(",");
    const seen = new Set();
    return rawValues
        .map(item => String(item || "").trim())
        .filter(item => {
            if (!item || item === "Нет") return false;
            const key = item.toLocaleLowerCase("ru");
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}

function getPrimaryUsefulType(type) {
    return getUsefulTypes(type)[0] || "";
}

function usefulTypeHas(type, targetType) {
    if (!targetType) return true;
    const target = String(targetType).trim().toLocaleLowerCase("ru");
    return getUsefulTypes(type).some(item => item.toLocaleLowerCase("ru") === target);
}

const usefulTypeMap = {};
let usefulTypeMapNextIndex = 0;

usefulArticles.forEach(article => {
    getUsefulTypes(article.type).forEach(type => {
        if (usefulTypeMap[type] !== undefined) return;
        usefulTypeMap[type] = usefulTypeMapNextIndex % usefulTypePalettes.length;
        usefulTypeMapNextIndex += 1;
    });
});

function usefulTypeIndex(type) {
    const value = getPrimaryUsefulType(type);
    if (!value) return 0;

    if (usefulTypeMap[value] !== undefined) {
        return usefulTypeMap[value];
    }

    const index =
        usefulTypeMapNextIndex % usefulTypePalettes.length;

    usefulTypeMap[value] = index;
    usefulTypeMapNextIndex += 1;

    return index;
}

function usefulTypeClass(type) {
    const value = getPrimaryUsefulType(type) || String(type || '').trim();
    return value && value !== 'Нет' && value !== '-'
        ? `useful-type-${wikiAccentNameSuffix(value)}`
        : 'useful-type-untyped';
}

function usefulTypeAccent(type) {
    const primary = getPrimaryUsefulType(type);
    const key = `useful::${primary}`;
    const valid = value => /^#[\da-f]{6}$/i.test(String(value || ""));
    // Useful-article types have their own palette, separate from Devil Fruit types.
    try {
        const sources = [window.__wikiActiveAccentSettings, window.__wikiPortableAccentSettings];
        for (const palette of sources) {
            if (primary && palette && valid(palette[key])) return String(palette[key]).toLowerCase();
        }
    } catch (_) {}
    const colors = [
        "#a78bfa", "#60a5fa", "#34d399", "#fb923c",
        "#f472b6", "#22d3ee", "#f4cf74", "#5eead4",
        "#fb7185", "#c084fc", "#38bdf8", "#facc15"
    ];
    const suffix = wikiAccentNameSuffix(primary || type);
    const hashPart = suffix.slice(suffix.lastIndexOf('-') + 1);
    const index = (parseInt(hashPart, 36) || 0) % colors.length;
    return colors[index] || "#a78bfa";
}

/* Улитка (Дэн Дэн Муши): SVG Repo, коллекция Noto Emoji (Google), Apache 2.0, https://www.svgrepo.com/svg/398346/snail */
const WK_DDM_SVG = '<svg viewBox="4.1 6.3 120.5 114.0" class="wk-denden" aria-hidden="true" focusable="false"><path d="M28.43 53.34s1.67-18.16 23.03-28.02c24.95-11.52 50.69 4.77 57.49 24.57c5.81 16.91-.67 34.36-7.2 40.12s-15.16 20.54-42.23 19.39c-27.06-1.16-36.47-41.47-31.09-56.06z" fill="#a05d43"></path><path d="M49.93 102.48c3.95 4.1 15.93 7.1 26.68 3.65c10.75-3.45 11.32-6.72 11.32-6.72s-16.12 5.18-25.91.77s-15.36-23.03-15.36-23.03s-6.91 14.77 3.27 25.33z" fill="#d27856"></path><path d="M22.67 50.61c-2.17 1.63-4.03 4.89-5.18 7.05c-1.15 2.16-1.44 4.46-5.18 6.77c-3.74 2.3-6.91 1.3-7.92 2.3s.43 4.75 5.04 5.33c4.61.58 6.62-.72 6.62-.72s.43 10.65.43 16.41s3.17 28.2 21.31 31.53c14.64 2.69 22.89-.91 26.92-3.07c6.92-3.71 8.78-6.14 13.68-7.73c4.89-1.58 7.98.02 13.2-2.06c5.76-2.3 6.91-8.06 10.36-10.65c3.45-2.59 6.29-1.87 9.6-4.61c3.31-2.74 2.59-5.57 8.01-10.32c2.07-1.81 4.46-3.31 5.04-4.89c.58-1.58-7.77-2.02-9.79-2.02c-2.02 0-4.82.07-4.82.07s-1.08 4.39-2.38 7.13c-1.3 2.74-10.51 15.12-13.39 16.41c-2.88 1.3-4.8 1.3-6.29 1.87c-1.49.58-9.41 4.61-12.72 5.04c-3.31.43-13.93 2.9-20.01-3.41c-5.09-5.28-6.33-12.28-6.62-16.17c-.29-3.89-.29-14.11-.29-14.11s1.73 2.06 7.39 2.06c3.46 0 6.14-3.62 5.47-4.89c-.86-1.63-4.77-1.13-6.62-2.21c-2.3-1.34-4.61-4.89-5.18-6.53c-.54-1.52-1.87-5.33-4.22-7.49c-2.42-2.22-5.85-4.03-11.52-3.93c-5.18.09-8.06.68-10.94 2.84z" fill="#e9bb91"></path><path d="M44.41 54.21s2.3-22.6 2.59-26.2c.29-3.6 1.73-12.09 1.73-14.54s-.72-6.62-5.04-7.05s-5.76 4.89-5.9 8.49c-.14 3.6-1.73 34.55-1.73 34.55l-6.19-.14s.14-19.43.29-23.46c.14-4.03.14-10.94.14-12.38s0-7.49-5.47-7.2c-5.47.29-4.89 6.62-5.04 8.64s.86 16.55 1.01 19.43c.14 2.88 1.44 18.86 1.44 18.86l22.17 1z" fill="#e9bb91"></path><path d="M33.23 60.35s-1.82 3.93-4.41 3.93s-2.59-2.21-3.93-1.34c-1.34.86-.58 4.8 2.88 5.47c3.45.67 5.47-1.25 5.47-1.25s2.07 1.44 4.03 1.44c2.5 0 5.28-3.65 4.22-5.28c-1.06-1.63-2.88 1.25-4.61 1.15c-1.73-.09-3.65-4.12-3.65-4.12z" fill="#d27856"></path><path d="M59.2 26.07c-4.65 1.4-6.52 3.35-7.92 4.67c-1.4 1.32-1.92 4.34-.27 6.09s4.57 1.18 6.12.08c1.55-1.1 3.01-2.21 5.37-2.87c2.35-.66 5.89-.83 6.97-1.43c1.08-.59 1.86-2.31 1.49-4.12c-.37-1.82-1.36-2.86-4-3.32c-1.96-.34-4.68-.03-7.76.9z" fill="#d27856"></path><path d="M74.21 28.68c0 1.34.38 2.4 2.88 2.69c2.79.32 3.84-1.06 3.74-2.5c-.1-1.46-.77-2.3-2.78-2.69c-2.02-.38-3.84.48-3.84 2.5z" fill="#d27856"></path><path d="M46.66 16.39c-.49 4.1-1.75 7.14-3.84 6.91c-3.02-.34-2.98-3.74-2.98-7.87c0-3.87 1.14-6.9 4.13-6.57c2.86.31 3.15 3.69 2.69 7.53z" fill="#2e2c2f"></path><path d="M28.54 16.01c-.12 4.13-1.36 6.85-3.29 7.01c-2.29.19-3.61-3.55-3.73-7.58c-.11-3.87.71-6.39 3.53-6.57c3.31-.23 3.6 3.27 3.49 7.14z" fill="#2e2c2f"></path><path d="M88.99 92.59c-5.94-.33-14.78-5.95-15.07-22.55s6.15-23.86 13.24-22.65c6.72 1.15 7.87 10.17 7.1 16.41c-.77 6.24-2.59 13.34-6.72 11.32c-4.13-2.02-1.92-9.69-1.06-11.52c.86-1.82 2.11-3.93.86-5.18c-1.25-1.25-4.03.29-5.18 2.59c-1.15 2.3-3.55 7.77-1.25 15.07c2.3 7.29 11.8 8.16 15.55.77c3.74-7.39 4.61-21.21 1.34-27.64c-3.26-6.43-13.92-13.63-24.18-1.82c-9.92 11.41-6.24 31.57-3.84 37.52c2.4 5.95 7.49 13.15 17.56 14.4s18.62-10.65 19.29-11.71c.67-1.06 3.26-4.51.96-6.48c-2.3-1.97-4.89 2.54-5.57 3.5c-.65.97-6.12 8.36-13.03 7.97z" fill="#4f352e"></path></svg>';
function wkTypeIcon(t) { return String(t || '').trim() === 'Дэн Дэн Муши' ? WK_DDM_SVG : ''; }
function usefulTypeBadge(type, displayType = "") {
    const value = displayType || getPrimaryUsefulType(type);
    if (!value) return "";
    return `<span class="useful-type-badge ${usefulTypeClass(value)}">${wkTypeIcon(value)}${escapeHTML(value)}</span>`;
}

function usefulTypeBadges(type) {
    return getUsefulTypes(type)
        .map(value => usefulTypeBadge(type, value))
        .join(" ");
}

const fruitMap = Object.create(null);

fruits.forEach(
    fruit => {

        fruitMap[
            fruit.id
        ] = fruit;

    }
);

/* ============================================================
   СОСТОЯНИЕ / ИЗБРАННОЕ
   ============================================================ */

// Склонение по числу: ruPlural(5, "плод", "плода", "плодов") → "плодов".
function ruPlural(n, one, few, many) {
    const a = Math.abs(Math.trunc(Number(n) || 0));
    const m10 = a % 10, m100 = a % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
}
function ruCount(n, one, few, many) { return `${n} ${ruPlural(n, one, few, many)}`; }
window.ruPlural = ruPlural; window.ruCount = ruCount;

const CHARACTERS_PER_PAGE = 15;
let characterCurrentPage = 1;
const REWARDS_PER_PAGE = 15;
let rewardCurrentPage = 1;
const FRUITS_PER_PAGE = 15;
let fruitCurrentPage = 1;
const USEFUL_PER_PAGE = 15;
let usefulCurrentPage = 1;
let characterStatusFilter = "";
let characterArcFilter = "__all__";
let characterSagaFilter = "__all__";
// Card view is the default for the Characters tab. An explicit user choice
// saved earlier (list/grid) is respected; otherwise start in grid mode.
let characterDisplayMode = "grid";
try {
    const savedCharacterDisplayMode = localStorage.getItem("onePieceWikiCharacterDisplayModeV2");
    /* Режим «Список» убран: всегда карточки. */
} catch (error) {
    // The display switch still works when localStorage is unavailable.
}
let fruitArticleBackTarget = "fruits";
let favoriteKeys = [];
let recentVisits = [];

try {
    favoriteKeys = JSON.parse(
        localStorage.getItem("onePieceWikiFavorites") || "[]"
    );

    if (!Array.isArray(favoriteKeys)) {
        favoriteKeys = [];
    }
 } catch (error) {
    favoriteKeys = [];
}

try {
    recentVisits = JSON.parse(
        localStorage.getItem("onePieceWikiRecentVisits") || "[]"
    );
    if (!Array.isArray(recentVisits)) recentVisits = [];
} catch (error) {
    recentVisits = [];
}

function saveRecentVisits() {
    try {
        localStorage.setItem(
            "onePieceWikiRecentVisits",
            JSON.stringify(recentVisits.slice(0, 5))
        );
    } catch (error) {
        console.warn("Не удалось сохранить историю посещений.", error);
    }
}

function recordRecentVisit(type, id) {
    const key = `${type}:${id}`;
    recentVisits = recentVisits.filter(item => `${item.type}:${item.id}` !== key);
    recentVisits.unshift({ type, id });
    recentVisits = recentVisits.slice(0, 5);
    saveRecentVisits();
    renderRecentVisits();
}

function saveFavorites() {
    try {
        localStorage.setItem(
            "onePieceWikiFavorites",
            JSON.stringify(favoriteKeys)
        );
    } catch (error) {
        console.warn("Не удалось сохранить избранное.", error);
    }
}

function favoriteKey(type, id) {
    return `${type}:${id}`;
}

function favoriteStarHTML(type, id) {
    const active = isFavorite(type, id);

    return `
        <button
            type="button"
            class="favorite-list-star favorite-list-toggle ${active ? "active" : ""}"
            data-favorite-type="${escapeAttribute(type)}"
            data-favorite-id="${escapeAttribute(id)}"
            title="${active ? "Убрать из избранного" : "Добавить в избранное"}"
            aria-label="${active ? "Убрать из избранного" : "Добавить в избранное"}"
            aria-pressed="${active ? "true" : "false"}"
            onclick="toggleFavoriteFromList(event, '${escapeAttribute(type)}', '${escapeAttribute(id)}')"
        >${active ? "⭐" : "☆"}</button>
    `;
}

function favoriteSideHTML(type, id) {
    const active = isFavorite(type, id);
    return `
        <button
            type="button"
            class="catalog-favorite-button ${active ? "active" : ""}"
            data-favorite-type="${escapeAttribute(type)}"
            data-favorite-id="${escapeAttribute(id)}"
            title="${active ? "Убрать из избранного" : "Добавить в избранное"}"
            aria-label="${active ? "Убрать из избранного" : "Добавить в избранное"}"
            aria-pressed="${active ? "true" : "false"}"
            onclick="toggleFavoriteFromList(event, '${escapeAttribute(type)}', '${escapeAttribute(id)}')"
        >${active ? "⭐" : "☆"}</button>
    `;
}

function toggleFavoriteFromList(event, type, id) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    toggleFavorite(type, id);
    updateListFavoriteButtons(type, id);
}

function updateListFavoriteButtons(type, id) {
    const active = isFavorite(type, id);

    document
        .querySelectorAll(".favorite-list-toggle")
        .forEach(button => {
            if (
                button.dataset.favoriteType === type &&
                button.dataset.favoriteId === id
            ) {
                button.classList.toggle("active", active);
                button.textContent = active ? "⭐" : "☆";
                button.title = active
                    ? "Убрать из избранного"
                    : "Добавить в избранное";
                button.setAttribute(
                    "aria-label",
                    active
                        ? "Убрать из избранного"
                        : "Добавить в избранное"
                );
                button.setAttribute(
                    "aria-pressed",
                    active ? "true" : "false"
                );
            }
        });
}

function isFavorite(type, id) {
    return favoriteKeys.includes(
        favoriteKey(type, id)
    );
}

function toggleFavorite(type, id) {
    const key = favoriteKey(type, id);
    const index = favoriteKeys.indexOf(key);

    if (index >= 0) {
        favoriteKeys.splice(index, 1);
    } else {
        favoriteKeys.push(key);
    }

    saveFavorites();
    updateFavoriteButton(type, id, true);
    renderFavoritesList();
    renderRecentVisits();
}

function updateFavoriteButton(type, id, animate = false) {
    const button = document.getElementById(
        `articleFavoriteButton-${type}`
    );

    if (!button) {
        return;
    }

    const active = isFavorite(type, id);
    button.classList.toggle("active", active);
    button.innerHTML = active
        ? "⭐ Убрать из избранного"
        : "☆ Добавить в избранное";

    if (animate) {
        button.classList.remove("favorite-pulse");
        void button.offsetWidth;
        button.classList.add("favorite-pulse");
        window.setTimeout(() => {
            button.classList.remove("favorite-pulse");
        }, 320);
    }
}

function favoriteButtonHTML(type, id) {
    const active = isFavorite(type, id);

    return `
        <div class="article-actions">
            <button
                id="articleFavoriteButton-${escapeAttribute(type)}"
                type="button"
                class="favorite-button ${active ? "active" : ""}"
                onclick="toggleFavorite('${escapeAttribute(type)}', '${escapeAttribute(id)}')"
            >
                ${active ? "⭐ Убрать из избранного" : "☆ Добавить в избранное"}
            </button>
        </div>
    `;
}

function favoriteDisplayData(key) {
    const separator = key.indexOf(":");

    if (separator < 0) {
        return null;
    }

    return {
        type: key.slice(0, separator),
        id: key.slice(separator + 1)
    };
}

function renderFavoritesList() {
    const container = document.getElementById("favoritesList");

    if (!container) {
        return;
    }

    const items = [];

    favoriteKeys.forEach(key => {
        const data = favoriteDisplayData(key);

        if (!data) {
            return;
        }

        let item = null;
        let icon = "";
        let label = "";
        let metaHTML = "";
        let itemClass = "";

        if (data.type === "character") {
            item = characterMap[data.id];
            icon = "👤";
            label = item ? item.name : "";

            if (item) {
                const statusBadge = characterStatusBadge(item.status);
                const chapterMeta =
                    item.chapter && item.chapter !== "Нет"
                        ? "Глава " + escapeHTML(item.chapter)
                        : "";

                metaHTML =
                    (statusBadge || chapterMeta)
                        ? `${statusBadge}${statusBadge && chapterMeta ? " • " : ""}${chapterMeta}`
                        : "";

                itemClass =
                    "character-status-item " +
                    (
                        item.status && item.status !== "Нет"
                            ? getCharacterStatusClass(item.status)
                            : ""
                    );
            }
        } else if (data.type === "story") {
            item = storyArcs.find(arc => arc.id === data.id);
            icon = "📖";
            label = item ? `Арка: ${item.name}` : "";

            if (item) {
                // Каюта использует ту же мета-разметку сюжетной арки,
                // что и основная вкладка «Сюжет»: главы • эпизоды.
                metaHTML = storyArcCountMetaHTML(item);
                itemClass = `story-saga-item ${getStorySagaClass(item.saga)}`;
            }
        } else if (data.type === "fruit") {
            item = fruitMap[data.id];
            icon = "🍎";
            label = item ? item.name : "";

            if (item) {
                metaHTML = item.type
                    ? fruitTypeBadge(item.type)
                    : "";
                itemClass = `fruit-item fruit-border-${fruitTypeClass(item.type)}`;
            }
        } else if (data.type === "useful") {
            item = usefulArticleMap[data.id];
            icon = "💡";
            label = item ? item.name : "";
            metaHTML = item && item.type && item.type !== "Нет"
                ? usefulTypeBadge(item.type)
                : "";
            itemClass = item
                ? `useful-favorite-item ${usefulTypeClass(item.type)}`
                : "useful-favorite-item";
        }

        if (item && wkPublicRecord1560(data.type,data.id) && label) {
            items.push({ ...data, icon, label, metaHTML, itemClass });
        }
    });

    if (!items.length) {
        container.innerHTML = `
            <div class="favorite-empty">
                Здесь пока нет избранных статей.<br>
                Открой статью и нажми «☆ Добавить в избранное».
            </div>
        `;
        return;
    }

    container.innerHTML = items.map(item => `
        <div
            class="character-item useful-item favorite-cabin-item ${item.itemClass}"
            onclick="openFavoriteArticle('${escapeAttribute(item.type)}', '${escapeAttribute(item.id)}')"
        >
            <div class="character-name card-title">
                ${item.icon} ${escapeHTML(item.label)}
            </div>
            ${item.metaHTML ? `
                <div class="character-meta card-meta-right">
                    ${item.metaHTML}
                </div>
            ` : ""}
            ${favoriteStarHTML(item.type, item.id)}
        </div>
    `).join("");
}

function renderRecentVisits() {
    const container = document.getElementById("recentVisitsList");
    if (!container) return;

    const items = [];

    recentVisits.forEach(visit => {
        let item = null;
        let icon = "";
        let label = "";
        let metaHTML = "";
        let itemClass = "";

        if (visit.type === "character") {
            item = characterMap[visit.id];
            icon = "👤";
            label = item ? item.name : "";
            if (item) {
                const statusBadge = characterStatusBadge(item.status);
                const chapter = item.chapter && item.chapter !== "Нет"
                    ? "Глава " + escapeHTML(item.chapter)
                    : "";
                metaHTML = `${statusBadge}${statusBadge && chapter ? " • " : ""}${chapter}`;
                itemClass = `character-status-item ${getCharacterStatusClass(item.status)}`;
            }
        } else if (visit.type === "story") {
            item = storyArcs.find(arc => arc.id === visit.id);
            icon = "📖";
            label = item ? `Арка: ${item.name}` : "";
            if (item) {
                // Каюта использует ту же мета-разметку сюжетной арки,
                // что и основная вкладка «Сюжет»: главы • эпизоды.
                metaHTML = storyArcCountMetaHTML(item);
                itemClass = `story-saga-item ${getStorySagaClass(item.saga)}`;
            }
        } else if (visit.type === "fruit") {
            item = fruitMap[visit.id];
            icon = "🍎";
            label = item ? item.name : "";
            if (item) {
                metaHTML = item.type ? fruitTypeBadge(item.type) : "";
                itemClass = `fruit-item fruit-border-${fruitTypeClass(item.type)}`;
            }
        } else if (visit.type === "useful") {
            item = usefulArticleMap[visit.id];
            icon = "💡";
            label = item ? item.name : "";
            metaHTML = item && item.type && item.type !== "Нет"
                ? usefulTypeBadge(item.type)
                : "";
            itemClass = item
                ? `useful-favorite-item ${usefulTypeClass(item.type)}`
                : "useful-favorite-item";
        }

        if (item && wkPublicRecord1560(visit.type,visit.id) && label) items.push({ ...visit, icon, label, metaHTML, itemClass });
    });

    if (!items.length) {
        container.innerHTML = `<div class="recent-empty">История посещений пока пуста.</div>`;
        return;
    }

    container.innerHTML = items.map(item => `
        <div
            class="character-item recent-visit-item ${item.itemClass}"
            onclick="openRecentArticle('${escapeAttribute(item.type)}', '${escapeAttribute(item.id)}')"
        >
            <div class="character-name card-title">
                ${item.icon} ${escapeHTML(item.label)}
            </div>
            ${item.metaHTML ? `<div class="character-meta card-meta-right">${item.metaHTML}</div>` : ""}
        </div>
    `).join("");
}

function openRecentArticle(type, id) {
    if(!wkPublicRecord1560(type,id)) return;
    window.__wikiInternalNavigation = true;

    try {

    if (type === "character") {
        switchTab("characters");
        openCharacterArticle(id, "recent");
    } else if (type === "story") {
        switchTab("story");
        openStoryArticle(id, "recent");
    } else if (type === "fruit") {
        switchTab("fruits");
        openFruitArticle(id, "recent");
    } else if (type === "useful") {
        switchTab("useful");
        openUsefulArticle(id, "recent");
    }
    } finally {
        window.__wikiInternalNavigation = false;
    }
}

function openFavoriteArticle(type, id) {
    if(!wkPublicRecord1560(type,id)) return;
    window.__wikiInternalNavigation = true;

    try {

    if (type === "character") {
        switchTab("characters");
        openCharacterArticle(id, "favorites");
    } else if (type === "story") {
        switchTab("story");
        openStoryArticle(id, "favorites");
    } else if (type === "fruit") {
        switchTab("fruits");
        openFruitArticle(id, "favorites");
    } else if (type === "useful") {
        switchTab("useful");
        openUsefulArticle(id, "favorites");
    }
    } finally {
        window.__wikiInternalNavigation = false;
    }
}

/* ============================================================
   ГЛОБАЛЬНЫЙ ПОИСК
   ============================================================ */

function openGlobalSearch() {
    const modal = document.getElementById("globalSearchModal");
    const input = document.getElementById("globalSearchInput");

    if (!modal || !input) {
        return;
    }

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    input.focus();
    renderGlobalSearchResults("");
}

function closeGlobalSearch(event) {
    const modal = document.getElementById("globalSearchModal");

    if (!modal) {
        return;
    }

    if (event && event.target !== modal) {
        return;
    }

    modal.classList.remove("active");
    document.body.style.overflow = "";
}



function openGlobalResult(type, id) {
    if(!wkPublicRecord1560(type,id)) return;
    closeGlobalSearch();

    if (type === "character") {
        switchTab("characters");
        openCharacterArticle(id, "global");
    } else if (type === "story") {
        switchTab("story");
        openStoryArticle(id, "global");
    } else if (type === "fruit") {
        switchTab("fruits");
        openFruitArticle(id, "global");
    } else if (type === "useful") {
        switchTab("useful");
        openUsefulArticle(id, "global");
    }
}

/* ============================================================
   ГЛОБАЛЬНЫЕ ВКЛАДКИ
   ============================================================ */

function toggleSectionFilters(sectionName) {
    const panel = document.getElementById(sectionName + "FiltersPanel");
    const button = document.getElementById(sectionName + "FiltersButton");

    if (!panel || !button) {
        return;
    }

    // `hidden` is the canonical state. Treat legacy inline display:none as closed,
    // then remove it so it cannot override the panel's visible state.
    const shouldOpen = panel.hidden || panel.style.display === "none";
    panel.style.removeProperty("display");
    panel.hidden = !shouldOpen;
    button.setAttribute("aria-expanded", String(shouldOpen));
}

function closeAllSectionFilters() {
    ["characters", "story", "rewards", "fruits", "useful"].forEach(sectionName => {
        const panel = document.getElementById(sectionName + "FiltersPanel");
        const button = document.getElementById(sectionName + "FiltersButton");
        if (panel) panel.hidden = true;
        if (button) button.setAttribute("aria-expanded", "false");
    });
}

function switchTab(tabName) {

    if (typeof setArticleViewMode === "function") {
        setArticleViewMode(false);
    }

    document.body.dataset.activeTab = tabName;
    if (!window.__wkCatalogMobile1276?.() && window.__wkTabFlush) window.__wkTabFlush(tabName);
    closeAllSectionFilters();

    /*
     * Закрываем открытые статьи и
     * возвращаем каталоги в исходное состояние.
     */

    document.getElementById(
        "characterArticle"
    ).style.display = "none";

    document.getElementById(
        "characterList"
    ).style.display = "flex";

    document.getElementById(
        "characterPagination"
    ).style.display = "flex";

    document.getElementById(
        "search"
    ).parentElement.style.display =
        "block";

    document.getElementById(
        "totalStats"
    ).parentElement.style.display =
        "flex";

    document.getElementById(
        "storyArticle"
    ).style.display = "none";

    document.getElementById(
        "storyList"
    ).style.display = "flex";

    document.getElementById(
        "storySearch"
    ).parentElement.style.display =
        "block";

    const rewardsSearchRow = document.querySelector(".rewards-search-row");
    if (rewardsSearchRow) {
        rewardsSearchRow.style.display = "flex";
    }

    const rewardsFiltersPanel = document.getElementById("rewardsFiltersPanel");
    const rewardsFiltersButton = document.getElementById("rewardsFiltersButton");
    if (rewardsFiltersPanel) {
        rewardsFiltersPanel.hidden = true;
    }
    if (rewardsFiltersButton) {
        rewardsFiltersButton.setAttribute("aria-expanded", "false");
    }

    document.querySelector(
        ".fruits-search-row"
    ).style.display =
        "flex";

    document.getElementById(
        "fruitControlsRow"
    ).style.display =
        "flex";

    document.querySelector(
        ".useful-search-row"
    ).style.display =
        "flex";

    const usefulTypeControls =
        document.getElementById("usefulTypeControls");

    if (usefulTypeControls) {
        usefulTypeControls.style.display = "block";
    }

    document.getElementById(
        "fruitArticle"
    ).style.display = "none";

    document.getElementById(
        "fruitsList"
    ).style.display = "flex";

    document.getElementById(
        "fruitControlsRow"
    ).style.display =
        "flex";

    document.querySelector(
        ".fruits-search-row"
    ).style.display =
        "flex";

    document.getElementById(
        "usefulArticle"
    ).style.display =
        "none";

    document.getElementById(
        "usefulList"
    ).style.display =
        "flex";

    /*
     * Скрываем все разделы.
     */

    document.querySelectorAll(
        ".section"
    ).forEach(
        section => {

            section.classList.remove(
                "active"
            );

        }
    );

    /*
     * Снимаем active со всех вкладок.
     */

    document.querySelectorAll(
        ".main-tab"
    ).forEach(
        tab => {

            tab.classList.remove(
                "active"
            );

        }
    );

    /*
     * Показываем выбранный раздел.
     */

    const section =
        document.getElementById(
            tabName + "Section"
        );

    const tab =
        document.getElementById(
            "tab" +
            tabName.charAt(0).toUpperCase() +
            tabName.slice(1)
        );

    if (section) {

        section.classList.add(
            "active"
        );

    }

    if (tab) {

        tab.classList.add(
            "active"
        );

    }

    if (window.__wkCatalogMobile1276?.() && window.__wkTabFlush) window.__wkTabFlush(tabName);

    if (tabName === "favorites") {
        renderFavoritesList();
        renderRecentVisits();
    }

    if (tabName === "story") {
        storyDisplayMode = "sagas";
        if (typeof renderStoryAccordionFinal === "function") {
            renderStoryAccordionFinal();
        }
    }

    /*
     * Меняем подпись под заголовком.
     */

    window.scrollTo(
        0,
        0
    );

    if (document.body.classList.contains("article-view-open")) {
        setArticleViewMode(true);
    }

}

/* ============================================================
   ПРОСМОТРИЩИК ИЗОБРАЖЕНИЙ
   ============================================================ */

function openImageViewer(url) {

    if (!url || url === "Нет") {
        return;
    }

    const viewer = document.getElementById("imageViewer");
    const image = document.getElementById("imageViewerImage");
    const error = document.getElementById("imageViewerError");
    const openLink = document.getElementById("imageViewerOpen");

    if (!viewer || !image || !error || !openLink) {
        console.error("Просмотрщик изображений не найден в HTML.");
        return;
    }

    image.onload = function() {
        image.style.display = "block";
        error.style.display = "none";
    };

    image.onerror = function() {
        image.style.display = "none";
        error.style.display = "block";
    };

    image.style.display = "block";
    error.style.display = "none";
    image.alt = "";
    openLink.href = url;

    viewer.classList.add("active");
    document.body.style.overflow = "hidden";

    image.src = url;
}

function closeImageViewer(event) {

    const viewer = document.getElementById("imageViewer");

    if (!viewer) {
        return;
    }

    if (
        event &&
        event.target !== viewer
    ) {
        return;
    }

    viewer.classList.remove("active");
    document.body.style.overflow = "";

    const image = document.getElementById("imageViewerImage");

    if (image) {
        image.src = "";
    }
}

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        closeImageViewer();
    }

});

/* ============================================================
   ССЫЛКИ ФРУКТОВ / КОРАБЛЕЙ / ФЛАГОВ
   ============================================================ */

window.__wikiTryPortraitImage = function(img) {
    if (!img) return false;
    let choices = [];
    try { choices = JSON.parse(img.getAttribute('data-wiki-fallbacks') || '[]'); } catch (e) { choices = []; }
    let index = Number(img.getAttribute('data-wiki-fallback-index') || 0);
    while (index < choices.length) {
        const next = String(choices[index++] || '').trim();
        img.setAttribute('data-wiki-fallback-index', String(index));
        if (!next || next === img.src) continue;
        img.src = next;
        if (img.dataset && Object.prototype.hasOwnProperty.call(img.dataset, 'imageUrl')) img.dataset.imageUrl = next;
        return true;
    }
    return false;
};

function makeInlineArticleImage(url, alt = "", className = "", fallbackCandidates = []) {

    if (!url || url === "Нет") {
        return "";
    }

    const safeUrl = escapeAttribute(url);
    const safeAlt = escapeAttribute(alt || "");
    const safeClass = className
        ? " " + escapeAttribute(className)
        : "";
    const safeFallbacks = escapeAttribute(JSON.stringify(Array.isArray(fallbackCandidates) ? fallbackCandidates : []));

    return `
        <div class="article-inline-image-wrap${safeClass}">
            <img
                class="article-inline-image"
                src="${safeUrl}"
                alt="${safeAlt}"
                loading="lazy"
                decoding="async"
                data-image-url="${safeUrl}"
                data-wiki-fallbacks="${safeFallbacks}"
                onclick="
                    event.preventDefault();
                    event.stopPropagation();
                    openImageViewer(this.dataset.imageUrl);
                "
                onerror="if(!window.__wikiTryPortraitImage(this)){this.closest('.article-inline-image-wrap').classList.add('image-load-error');}"
            >
            <div class="article-inline-image-error">
                Изображение недоступно
            </div>
        </div>
    `;
}

function makeLink(
    name,
    url,
    icon = ""
) {

    if (
        !name ||
        name === "Нет"
    ) {
        return "";
    }

    const safeName =
        escapeHTML(name);

    if (
        url &&
        url !== "Нет"
    ) {

        /*
         * ВАЖНО:
         * URL больше не вставляется непосредственно
         * внутрь JavaScript-кода onclick.
         *
         * Раньше URL выглядел примерно так:
         * openImageViewer('URL');
         *
         * Если в URL встречался апостроф,
         * HTML-экранирование превращало его обратно
         * в символ ' при разборе атрибута, и JavaScript
         * ломался.
         *
         * Теперь URL хранится в data-image-url.
         */

        const safeUrl =
            escapeAttribute(url);

        return `

            <div class="icon-link">

                <a
                    class="object-icon"
                    href="#"
                    data-image-url="${safeUrl}"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        openImageViewer(
                            this.dataset.imageUrl
                        );
                    "
                    title="Открыть изображение"
                >

                    ${icon}

                </a>

                <span>

                    ${safeName}

                </span>

            </div>

        `;

    }

    return `

        <div class="icon-link">

            <span class="object-icon">

                ${icon}

            </span>

            <span>

                ${safeName}

            </span>

        </div>

    `;

}

/* ============================================================
   СТАТИСТИКА
   ============================================================ */

function getStatusLabel(status) {
    // Статусы показываем как есть: новые статусы всё равно не склоняются автоматически.
    return String(status || "");

    const labels = {

        "Пират": "Пиратов",

        "Дозорный": "Дозорных",

        "Дозор": "Дозорных",

        "Гражданский": "Гражданских",

        "Существо": "Существ",

        "Охотник": "Охотников",

        "Бандит": "Бандитов",

        "Повар": "Поваров",

        "Пандамен": "Пандаменов",

        "Революционер": "Революционеров",

        "Рыбочеловек": "Рыболюди",

        "Охотник за головами":
            "Охотников за головами"

    };

    if (labels[status]) {

        return labels[status];

    }

    return status;

}

function renderStats() {
    if (window.__wkCatalogLazy1276?.("characters", "applyCharacterSearch")) return;

    const totalStats =
        document.getElementById(
            "totalStats"
        );

    const stats =
        document.getElementById(
            "stats"
        );

    // Счётчики статусов показывают полное количество по базе (без скрытых
    // спойлеров), независимо от выбранного статуса, поиска, саги и арки.
    // Фильтры влияют только на список карточек, но не на общие числа.
    const visibleCharacters = wkPublicRows1560(characters,'character');
    const statusCounts = {};
    const charactersForStatusCounts = visibleCharacters;

    charactersForStatusCounts.forEach(character => {
        getCharacterStatuses(character.status).forEach(status => {
            if (!statusCounts[status]) statusCounts[status] = 0;
            statusCounts[status]++;
        });
    });

    /* v541: не пересоздаём кнопки статусов, если ничего не изменилось: иначе они мигали (теряли цвет до повторной раскраски) при каждом обновлении списка */
    const totalHtml = `Всего персонажей:&nbsp;<strong>${visibleCharacters.length}</strong>`;
    if (totalStats.__wkT !== totalHtml) { totalStats.innerHTML = totalHtml; totalStats.__wkT = totalHtml; }

    totalStats.classList.add("stat-button");
    totalStats.setAttribute("role", "button");
    totalStats.setAttribute("tabindex", "0");
    totalStats.title = "Сбросить фильтр статуса";
    totalStats.style.setProperty("--status-accent", "#f8fafc");
    totalStats.classList.toggle("active", !characterStatusFilter);
    totalStats.onclick = () => setCharacterStatusFilter("");

    let html = "";

    Object.keys(statusCounts)

        .sort(
            (a, b) => {

                const countDifference =
                    statusCounts[b]
                    -
                    statusCounts[a];

                if (
                    countDifference !== 0
                ) {

                    return countDifference;

                }

                return a.localeCompare(
                    b,
                    "ru",
                    {
                        sensitivity:
                            "base"
                    }
                );

            }
        )

        .forEach(
            status => {

                html += `

                    <button
                        type="button"
                        class="stat stat-button status-stat-button ${status === characterStatusFilter ? "active" : ""}"
                        data-status="${escapeAttribute(status)}"
                        style="--status-accent: ${getCharacterStatusAccent(status)}"
                        title="Показать персонажей с этим статусом"
                    >
                        ${escapeHTML(
                            getStatusLabel(
                                status
                            )
                        )}:&nbsp;<strong>${statusCounts[status]}</strong>
                    </button>

                `;

            }
        );

    const statsSig = html + '|' + characterStatusFilter;
    const statsSame = stats.__wkSig === statsSig && !!stats.querySelector('.status-stat-button') && totalStats.parentElement === stats;
    if (!statsSame) { stats.innerHTML = html; stats.__wkSig = statsSig; }

    // На телефоне цветные кнопки заменяются компактным выпадающим списком.
    const mobileStatusTotal = document.getElementById("mobileCharacterTotalCount");
    const mobileStatusSelect = document.getElementById("mobileCharacterStatusFilter");
    if (mobileStatusTotal) {
        mobileStatusTotal.textContent = `Всего персонажей: ${visibleCharacters.length}`;
    }
    if (mobileStatusSelect) {
        const sortedStatuses = Object.keys(statusCounts).sort((a, b) => {
            const countDifference = statusCounts[b] - statusCounts[a];
            return countDifference !== 0 ? countDifference : a.localeCompare(b, "ru", { sensitivity: "base" });
        });
        mobileStatusSelect.innerHTML = `<option value="">Все статусы</option>` + sortedStatuses.map(status =>
            `<option value="${escapeAttribute(status)}">${escapeHTML(getStatusLabel(status))}: ${statusCounts[status]}</option>`
        ).join("");
        mobileStatusSelect.value = characterStatusFilter || "";
    }

    // Keep the total-count button beside the status chips, not mixed in
    // with the sort / arc / saga dropdowns above them.
    if (totalStats && totalStats.parentElement !== stats) {
        stats.prepend(totalStats);
    }

    if (!statsSame) stats.querySelectorAll(".status-stat-button").forEach(button => {
        button.addEventListener("click", () => {
            setCharacterStatusFilter(button.dataset.status);
        });
    });

    renderCharacterArcSagaFilters();

}

function renderCharacterArcSagaFilters() {
    const arcSelect = document.getElementById("characterArcFilter");
    const sagaSelect = document.getElementById("characterSagaFilter");

    const arcs = [];
    const sagas = [];
    const seenArcs = new Set();
    const seenSagas = new Set();

    characters.forEach(character => {
        const arc = String(character.arc || "").trim();
        const saga = String(character.saga || "").trim();

        if (arc && arc !== "Нет" && !seenArcs.has(arc)) {
            seenArcs.add(arc);
            arcs.push(arc);
        }

        if (saga && saga !== "Нет" && !seenSagas.has(saga)) {
            seenSagas.add(saga);
            sagas.push(saga);
        }
    });

    if (arcSelect) {
        const current = characterArcFilter;
        arcSelect.innerHTML = `<option value="__all__">Все арки</option>` +
            arcs.map(arc => `<option value="${escapeAttribute(arc)}">${escapeHTML(arc)}</option>`).join("");
        arcSelect.value = arcs.includes(current) ? current : "__all__";
        characterArcFilter = arcSelect.value;
    }

    if (sagaSelect) {
        const current = characterSagaFilter;
        sagaSelect.innerHTML = `<option value="__all__">Все саги</option>` +
            sagas.map(saga => `<option value="${escapeAttribute(saga)}">${escapeHTML(saga)}</option>`).join("");
        sagaSelect.value = sagas.includes(current) ? current : "__all__";
        characterSagaFilter = sagaSelect.value;
    }
}

/* ============================================================
   СОРТИРОВКА ПЕРСОНАЖЕЙ
   ============================================================ */

function chapterNumber(value) {
    if (value === null || value === undefined || value === "") return 999999999;
    const number = parseInt(String(value), 10);
    if (Number.isNaN(number)) return 999999999;
    return number;
}

function parseCharacterSortRanges(value) {
    const source = String(value ?? "").split("(")[0];
    const ranges = [];
    const regex = /(\d+)\s*(?:[-–—]\s*(\d+))?/g;
    let match;
    while ((match = regex.exec(source)) !== null) {
        const first = Number(match[1]);
        const last = match[2] === undefined ? first : Number(match[2]);
        if (Number.isFinite(first) && Number.isFinite(last) && first > 0 && last > 0) {
            ranges.push({ start: Math.min(first, last), end: Math.max(first, last) });
        }
    }
    return ranges.sort((a, b) => a.start - b.start || a.end - b.end);
}

function buildCharacterEpisodeChapterAnchors() {
    const arcs = typeof storyArcs !== "undefined" && Array.isArray(storyArcs) ? storyArcs : [];
    const anchors = [];
    arcs.forEach(arc => {
        const saga = String(arc.saga || "").trim().toLocaleLowerCase("ru-RU");
        const filler = arc.filler === true || arc.filler === 1 || String(arc.filler).toLowerCase() === "true";
        const movie = arc.movie === true || arc.movie === 1 || String(arc.movie).toLowerCase() === "true";
        // Cover stories and films are separate tracks, not anchors for the anime-to-manga timeline.
        if (filler || movie || /обложк/.test(saga) || saga === "полнометражные фильмы") return;
        const chapters = parseCharacterSortRanges(arc.chapters);
        const episodes = parseCharacterSortRanges(arc.episodes);
        if (!chapters.length || !episodes.length) return;
        anchors.push({ episode: Math.min(...episodes.map(x => x.start)), chapter: Math.min(...chapters.map(x => x.start)) });
        anchors.push({ episode: Math.max(...episodes.map(x => x.end)), chapter: Math.max(...chapters.map(x => x.end)) });
    });
    anchors.sort((a, b) => a.episode - b.episode || a.chapter - b.chapter);
    // Merge repeated episode anchors while preserving their average manga position.
    const merged = [];
    anchors.forEach(point => {
        const last = merged[merged.length - 1];
        if (last && last.episode === point.episode) {
            last.chapter = (last.chapter * last.count + point.chapter) / (last.count + 1);
            last.count++;
        } else {
            merged.push({ episode: point.episode, chapter: point.chapter, count: 1 });
        }
    });
    return merged.map(({ episode, chapter }) => ({ episode, chapter }));
}

function characterEpisodeChapterPosition(episodeValue, anchors) {
    const episode = chapterNumber(episodeValue);
    if (episode === 999999999 || !anchors || anchors.length < 2) return 999999999;
    const interpolate = (a, b) => {
        if (!a || !b || b.episode === a.episode) return a ? a.chapter : 999999999;
        const ratio = (episode - a.episode) / (b.episode - a.episode);
        return a.chapter + ratio * (b.chapter - a.chapter);
    };
    for (let i = 0; i < anchors.length - 1; i++) {
        const left = anchors[i], right = anchors[i + 1];
        if (right.episode <= left.episode) continue;
        if (episode >= left.episode && episode <= right.episode) return interpolate(left, right);
    }
    // A known episode outside the mapped range remains sortable instead of falling into the no-data block.
    for (let i = 0; i < anchors.length - 1; i++) {
        if (anchors[i + 1].episode > anchors[i].episode) {
            if (episode < anchors[0].episode) return interpolate(anchors[i], anchors[i + 1]);
            break;
        }
    }
    for (let i = anchors.length - 2; i >= 0; i--) {
        if (anchors[i + 1].episode > anchors[i].episode) return interpolate(anchors[i], anchors[i + 1]);
    }
    return 999999999;
}

function characterStoryOrder(character, episodeChapterAnchors) {
    const chapter = chapterNumber(character && character.chapter);
    if (chapter !== 999999999 && chapter > 0) return chapter;
    const episode = chapterNumber(character && character.episode);
    if (episode !== 999999999 && episode > 0) return characterEpisodeChapterPosition(episode, episodeChapterAnchors);
    return 999999999;
}

// v1281: one bounded cache per pure sort; visibility is recalculated by callers.
// Compare current record identities and all comparator inputs, including edited timeline anchors.
const wkSortCache1281 = Object.create(null);
function wkSortInputs1281(rows, fields) {
    const result = [];
    for (const row of rows) {
        if (!row || typeof row !== 'object') return null;
        result.push(row);
        for (const field of fields) {
            const value = row[field];
            if (value != null && !['string','number','boolean','undefined'].includes(typeof value)) return null;
            result.push(value);
        }
    }
    return result;
}
function wkSortSame1281(a,b) {
    return !!a && !!b && a.length === b.length && a.every((x,i)=>Object.is(x,b[i]));
}
function wkCachedSort1281(slot, mode, rows, fields, extraRows, extraFields, compute) {
    // Limit retained references and bypass the cache for unusual or oversized input.
    if (rows.length > 5000 || (extraRows && extraRows.length > 5000)) { delete wkSortCache1281[slot]; return compute(); }
    const inputs = wkSortInputs1281(rows, fields);
    const extra = extraRows ? wkSortInputs1281(extraRows, extraFields) : [];
    if (!inputs || !extra) { delete wkSortCache1281[slot]; return compute(); }
    const prev = wkSortCache1281[slot];
    if (prev && prev.mode === mode && wkSortSame1281(inputs,prev.inputs) && wkSortSame1281(extra,prev.extra)) return prev.sorted.slice();
    const sorted = compute();
    wkSortCache1281[slot] = {mode,inputs,extra,sorted:sorted.slice()};
    return sorted;
}
// v1293: anime chronology uses the actual first-appearance episode, not manga estimates.
function wkEpisodeSort1293(mode, slot, rows, field) {
    return wkCachedSort1281(slot,mode,rows,[field,'excel_order'],null,[],()=>{
        const keys = new Map();
        const episodeOf = row => {
            if (!keys.has(row)) {
                const match = String(row[field] ?? '').trim().match(/^(?:эпизод\s*|серия\s*)?(\d+)/i);
                const n = match ? Number(match[1]) : 0;
                keys.set(row, Number.isSafeInteger(n) && n > 0 ? n : null);
            }
            return keys.get(row);
        };
        return [...rows].sort((a,b)=>{
            const x = episodeOf(a), y = episodeOf(b);
            if (x === null && y !== null) return 1;
            if (y === null && x !== null) return -1;
            const diff = x === null ? 0 : mode === 'episode_asc' ? x-y : y-x;
            return diff || (Number(a.excel_order)||0)-(Number(b.excel_order)||0);
        });
    });
}
function sortCharacters(list) {
    const sortType = document.getElementById("sort").value;
    if (sortType === 'episode_asc' || sortType === 'episode_desc') return wkEpisodeSort1293(sortType,'characters',list,'episode');
    const timeline = sortType === 'chapter_asc' || sortType === 'chapter_desc';
    const fields = timeline ? ['chapter','episode'] : sortType === 'alphabet' ? ['name'] : ['excel_order'];
    return wkCachedSort1281('characters',sortType,list,fields,timeline ? storyArcs : null,
        ['saga','filler','movie','chapters','episodes'],()=>sortCharactersFresh1281(list,sortType));
}
function sortCharactersFresh1281(list, sortType) {
    const sorted = [...list];
    if (sortType === "alphabet") {
        sorted.sort((a, b) => a.name.localeCompare(b.name, "ru", { sensitivity: "base" }));
    } else if (sortType === "chapter_asc" || sortType === "chapter_desc") {
        const anchors = buildCharacterEpisodeChapterAnchors();
        const keys = new Map();
        const orderOf = x => { if (!keys.has(x)) keys.set(x, characterStoryOrder(x, anchors)); return keys.get(x); };
        sorted.sort((a, b) => {
            const aOrder = orderOf(a);
            const bOrder = orderOf(b);
            return sortType === "chapter_asc" ? aOrder - bOrder : bOrder - aOrder;
        });
    } else if (sortType === "newest") {
        sorted.sort((a, b) => b.excel_order - a.excel_order);
    } else if (sortType === "oldest") {
        sorted.sort((a, b) => a.excel_order - b.excel_order);
    }
    return sorted;
}

/* ============================================================
   СПИСОК ПЕРСОНАЖЕЙ
   ============================================================ */

function getCharacterStatusClass(status) {
    // When called with a record's complete comma-separated status field,
    // keep the first/primary status as the card class unless a filter supplied one.
    const value = (String(status || "").split(/[,;\n\r]+/).map(x => x.trim()).filter(Boolean)[0] || "")
        .replace(/\s+/g, " ").trim().toLocaleLowerCase("ru");

    // Keep the established classes for the original semantic status families.
    // Custom statuses get their own deterministic class instead of sharing status-other-1/2/3.
    const established = {
        "капитан": "status-captain",
        "пират": "status-pirate",
        "дозорный": "status-marine",
        "дозор": "status-marine",
        "барок воркс": "status-barok",
        "революционер": "status-revolutionary",
        "гражданский": "status-citizen",
        "король": "status-royal",
        "принц": "status-royal",
        "королева": "status-royal",
        "раб": "status-worker",
        "рабыня": "status-worker"
    };
    if (established[value]) return established[value];

    const transliteration = {
        "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"yo","ж":"zh","з":"z","и":"i","й":"y",
        "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f",
        "х":"kh","ц":"ts","ч":"ch","ш":"sh","щ":"shch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya"
    };
    const slug = Array.from(value).map(ch => transliteration[ch] ?? (/[a-z0-9]/.test(ch) ? ch : "-")).join("")
        .replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "status";
    // Stable suffix prevents collisions between names that transliterate similarly.
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    return `status-custom-${slug}-${(hash >>> 0).toString(36)}`;
}

function getCharacterStatusAccent(status) {
    // Combined statuses use the first/primary status for article accent selection.
    const primary = String(status || "").split(/[,;\n\r]+/).map(x => x.trim()).filter(Boolean)[0] || "";
    const key = `status::${primary}`;
    const valid = value => /^#[\da-f]{6}$/i.test(String(value || ""));

    // Active settings are refreshed by applyAccentSettings; the portable snapshot
    // is also available before the local editor initializes (including on phones).
    try {
        const sources = [window.__wikiActiveAccentSettings, window.__wikiPortableAccentSettings];
        for (const palette of sources) {
            if (palette && valid(palette[key])) return String(palette[key]).toLowerCase();
        }
    } catch (_) {}

    const defaults = {
        "status-pirate": "#f87171", "status-marine": "#60a5fa", "status-barok": "#c084fc",
        "status-revolutionary": "#fbbf24", "status-citizen": "#5eead4", "status-royal": "#f4cf74",
        "status-worker": "#f472b6", "status-captain": "#ff66b8"
    };
    return defaults[getCharacterStatusClass(primary)] || "#d8b45a";
}

function getSagaAccent(saga) {
    const name = String(saga || "").trim();
    const key = `saga::${name}`;
    const valid = value => /^#[\da-f]{6}$/i.test(String(value || ""));
    // Arcs inherit their saga's selected color; consult the same portable palette
    // used by the color editor so freshly rendered arcs match the saga immediately.
    try {
        const sources = [window.__wikiActiveAccentSettings, window.__wikiPortableAccentSettings];
        for (const palette of sources) {
            if (name && palette && valid(palette[key])) return String(palette[key]).toLowerCase();
        }
    } catch (_) {}
    const colors = {
        "Ист-Блю": "#8fd3f4",
        "Алабаста": "#c9ad75",
        "Небесный Остров": "#b8c0ca",
        "Water 7": "#8A9EDC",
        "Триллер Барк": "#a979c7",
        "Великая Война": "#c96b6b",
        "Остров Рыболюдей": "#609dd1",
        "Дресс Роза": "#d78aa7",
        "Пирожный Остров": "#aa86c4",
        "Страна Вано": "#d77a7a",
        "Финальная": "#aa91cf",
        "Обложки": "#6fb6a6",
        "Полнометражные фильмы": "#afff85"
    };
    return colors[name] || "#d8b45a";
}

function getFruitTypeAccent(type) {
    const value = String(type || '').split(/[,;\n\r]+/).map(x => x.trim()).filter(Boolean)[0] || '';
    if (!value || value === 'Нет' || value === '-') return '#d8b45a';
    const key = `type::${value}`;
    const valid = color => /^#[\da-f]{6}$/i.test(String(color || ''));
    try {
        for (const palette of [window.__wikiActiveAccentSettings, window.__wikiPortableAccentSettings]) {
            if (palette && valid(palette[key])) return String(palette[key]).toLowerCase();
            if (palette) {
                const found = Object.entries(palette).find(([savedKey, color]) =>
                    savedKey.startsWith('type::') && savedKey.slice(6).trim().toLocaleLowerCase('ru') === value.toLocaleLowerCase('ru') && valid(color));
                if (found) return String(found[1]).toLowerCase();
            }
        }
    } catch (_) {}
    const defaults = { 'парамеция': '#bb9eff', 'логия': '#f967ae', 'зоан': '#65f6b7' };
    const colors = ['#a78bfa', '#60a5fa', '#34d399', '#fb923c', '#f472b6', '#22d3ee', '#f4cf74', '#5eead4', '#fb7185', '#c084fc', '#38bdf8', '#facc15'];
    const normalized = value.toLocaleLowerCase('ru');
    if (defaults[normalized]) return defaults[normalized];
    const suffix = wikiAccentNameSuffix(value);
    const hashPart = suffix.slice(suffix.lastIndexOf('-') + 1);
    return colors[(parseInt(hashPart, 36) || 0) % colors.length] || '#d8b45a';
}

function setArticleAccent(articleId, color) {

    const article = document.getElementById(articleId);

    if (article) {
        article.style.setProperty("--article-accent", color || "#d8b45a");
    }
}

function normalizeCharacterStatusLabel(status) {
    const label = String(status ?? "").replace(/\s+/g, " ").trim();
    if (!label) return "";
    const key = label.toLocaleLowerCase("ru-RU");
    if (key === "филлерный персонаж" || key === "нет") return "";
    const canonical = {
        "пират": "Пират", "фруктовик": "Фруктовик", "капитан": "Капитан",
        "дозорный": "Дозорный", "охотник за головами": "Охотник за головами",
        "доктор": "Доктор", "повар": "Повар", "рыбочеловек": "Рыбочеловек",
        "экс-пират": "Экс-Пират", "король": "Король", "житель": "Житель",
        "мечник": "Мечник", "воин": "Воин", "музыкант": "Музыкант",
        "учёный": "Учёный", "изобретатель": "Изобретатель", "русалка": "Русалка",
        "гигант": "Гигант", "зомби": "Зомби", "шичибукай": "Шичибукай", "ситибукай": "Шичибукай", "шичибукаи": "Шичибукай", "ситибукаи": "Шичибукай"
    };
    return canonical[key] || label;
}

function normalizeCharacterStatusText(status) {
    const seen = new Set();
    return String(status ?? "")
        .split(/[,;\n\r]+/)
        .map(normalizeCharacterStatusLabel)
        .filter(label => {
            if (!label) return false;
            const key = label.toLocaleLowerCase("ru-RU");
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        })
        .join(", ");
}

function getCharacterStatuses(status) {
    const key = String(status ?? "");
    let result = wkStatusMemo1119.get(key);
    if (!result) {
        result = normalizeCharacterStatusText(key).split(",").map(item => item.trim()).filter(Boolean);
        if (key.length <= 2048) {
            if (wkStatusMemo1119.size >= 256) wkStatusMemo1119.delete(wkStatusMemo1119.keys().next().value);
            wkStatusMemo1119.set(key,result);
        }
    }
    return result.slice();
}

function getPrimaryCharacterStatus(status) {
    return getCharacterStatuses(status)[0] || "";
}

function characterHasStatus(status, targetStatus) {
    if (!targetStatus) return true;
    return getCharacterStatuses(status).some(
        item => item.toLowerCase() === String(targetStatus).toLowerCase()
    );
}

function characterStatusBadge(status, displayStatus = "") {
    const value = displayStatus || getPrimaryCharacterStatus(status);

    if (!value) {
        return "";
    }

    const statusClass = getCharacterStatusClass(value);
    const badgeClass = statusClass.replace("status-", "status-badge-");

    return `
        <span class="character-status-badge ${badgeClass}">
            ${escapeHTML(value)}
        </span>
    `;
}

function characterStatusBadges(status) {
    return getCharacterStatuses(status)
        .map(item => characterStatusBadge(item, item))
        .join(" ");
}

function updateCharacterDisplayModeButtons() {
    document.querySelectorAll("[data-character-view-mode]").forEach(button => {
        const active = button.dataset.characterViewMode === characterDisplayMode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
    });
}

function setCharacterDisplayMode(mode) {
    characterDisplayMode = "grid";
    try {
        localStorage.setItem("onePieceWikiCharacterDisplayModeV2", characterDisplayMode);
    } catch (error) {
        // Keep the selected mode for this page session if storage is blocked.
    }
    characterCurrentPage = 1;
    updateCharacterDisplayModeButtons();
    applyCharacterSearch(false);
}

function getCharacterDisplayPageSize() {
    if (characterDisplayMode !== "grid") return CHARACTERS_PER_PAGE;

    // На ПК показываем ровно два ряда карточек. Число колонок берём
    // из реально рассчитанной CSS-сетки, чтобы учитывать ширину окна и масштаб браузера.
    if (window.innerWidth > 760) {
        const container = document.getElementById("characterList");
        const renderedWidth = container ? container.getBoundingClientRect().width : 0;
        if (container && renderedWidth > 0) {
            const columnsCSS = window.getComputedStyle(container).gridTemplateColumns || "";
            const columns = columnsCSS.trim().split(/\s+/).filter(Boolean).length;
            if (columns > 0 && !columnsCSS.includes("auto-fill") && !columnsCSS.includes("none")) {
                return columns * 2;
            }
        }

        // Если вкладка пока скрыта, приблизительно рассчитываем число колонок по доступной ширине.
        const section = document.getElementById("charactersSection");
        const sectionWidth = section ? section.getBoundingClientRect().width : 0;
        const availableWidth = sectionWidth > 0
            ? sectionWidth
            : Math.max(190, Math.min(window.innerWidth - 40, 1900));
        const columns = Math.max(1, Math.floor((availableWidth + 12) / (190 + 12)));
        return columns * 2;
    }

    // На мобильных устройствах сохраняем прежний объём страницы.
    return 16;
}

let characterGridResizeTimer = null;
let characterGridLastPageSize = null;
window.addEventListener("resize", () => {
    if (characterDisplayMode !== "grid") return;
    clearTimeout(characterGridResizeTimer);
    characterGridResizeTimer = setTimeout(() => {
        const nextPageSize = getCharacterDisplayPageSize();
        if (nextPageSize !== characterGridLastPageSize) {
            characterGridLastPageSize = nextPageSize;
            applyCharacterSearch(false);
        }
    }, 140);
});

// Первый рендер сеток (персонажи, плоды, награды) может случиться, пока вкладка скрыта
// или пока браузер ещё не применил CSS сетки (стили стоят ниже скрипта). Тогда число
// колонок угадывается приблизительно и во втором ряду не хватает карточек. Поэтому
// после каждого рендера, при загрузке и при изменении ширины перепроверяем размер
// страницы по фактической сетке и перерисовываем, если он не совпал.
const wikiGridPagers = [
    {
        listId: "characterList", gridClass: "character-display-grid",
        active: () => characterDisplayMode === "grid",
        size: () => getCharacterDisplayPageSize(),
        last: () => characterGridLastPageSize,
        setLast: v => { characterGridLastPageSize = v; },
        rerender: () => applyCharacterSearch(false)
    },
    {
        listId: "fruitsList", gridClass: "fruit-display-grid",
        active: () => typeof fruitDisplayMode !== "undefined" && fruitDisplayMode === "grid",
        size: () => getFruitDisplayPageSize(),
        last: () => fruitGridLastPageSize,
        setLast: v => { fruitGridLastPageSize = v; },
        rerender: () => applyFruitFilter()
    },
    {
        listId: "rewardsList", gridClass: null,
        active: () => typeof rewardDisplayMode !== "undefined" && (rewardDisplayMode === "grid" || rewardDisplayMode === "posters"),
        size: () => getRewardDisplayPageSize(),
        last: () => rewardGridLastPageSize,
        setLast: v => { rewardGridLastPageSize = v; },
        rerender: () => applyRewardFilters()
    },
    {
        listId: "usefulList", gridClass: "useful-display-grid",
        active: () => !!document.querySelector("#usefulList.useful-display-grid"),
        size: () => getUsefulDisplayPageSize(),
        last: () => (typeof usefulGridLastPageSize === "undefined" ? null : usefulGridLastPageSize),
        setLast: v => { usefulGridLastPageSize = v; },
        rerender: () => renderUsefulList()
    }
];
let wikiGridRecheckFrame = 0;
function scheduleWikiGridRecheck() {
    if (document.hidden || wikiGridRecheckFrame) return;
    wikiGridRecheckFrame = requestAnimationFrame(() => {
        wikiGridRecheckFrame = 0;
        if (window.innerWidth <= 760) return;
        wikiGridPagers.forEach(pager => {
            try {
                if (!pager.active()) return;
                const container = document.getElementById(pager.listId);
                if (!container || container.getBoundingClientRect().width <= 0) return;
                if (pager.gridClass && !container.classList.contains(pager.gridClass)) return;
                const last = pager.last();
                const next = pager.size();
                if (last !== null && next !== last) {
                    pager.setLast(next);
                    pager.rerender();
                }
            } catch (error) {
                // Сетка ещё не готова: следующая проверка случится при рендере или изменении ширины.
            }
        });
    });
}
// Совместимость со старым именем.
function scheduleCharacterGridRecheck() { scheduleWikiGridRecheck(); }
(function watchWikiGrids() {
    let observer=null, attached=false, pageHidden=false;
    let widths=new WeakMap();
    function onResize(entries){
        let changed=false;
        for(const entry of entries){
            const width=entry.contentRect.width;
            if(widths.get(entry.target)!==width){widths.set(entry.target,width);changed=true;}
        }
        if(changed)scheduleWikiGridRecheck();
    }
    function sync(){
        if(document.hidden||pageHidden){
            if(observer&&attached)observer.disconnect();
            attached=false; widths=new WeakMap();
            if(wikiGridRecheckFrame){cancelAnimationFrame(wikiGridRecheckFrame);wikiGridRecheckFrame=0;}
            return;
        }
        if(!attached&&typeof ResizeObserver!=='undefined'){
            observer=observer||new ResizeObserver(onResize);
            wikiGridPagers.forEach(pager=>{
                const container=document.getElementById(pager.listId);
                if(container)observer.observe(container);
            });
            attached=true;
        }
        scheduleWikiGridRecheck();
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});
    else sync();
    window.addEventListener('load',sync,{once:true});
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>{pageHidden=true;sync();});
    window.addEventListener('pageshow',()=>{pageHidden=false;sync();});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(scheduleWikiGridRecheck);
})();

function wikiFillerBadge(record) {
    if (!record || !(record.filler === true || record.filler === 1 || record.filler === 'true')) return '';
    const label = record.movie === true ? '🎬 Фильм вне манги' : '🎞 Филлер';
    const title = record.movie === true ? 'Неканонический полнометражный фильм' : 'Аниме-оригинал: отсутствует в манге';
    return `<span class="wiki-filler-badge" title="${title}">${label}</span>`;
}

function renderCharacterList(list) {
    if (window.__wkTabLazy && window.__wkTabLazy('characters', 'renderCharacterList', arguments)) return;

    list = (Array.isArray(list) ? list : []).filter(character => !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(character,"character") : character.__wikiSpoiler));

    const container =
        document.getElementById("characterList");

    const pagination =
        document.getElementById("characterPagination");

    if (!container) {
        return;
    }

    container.classList.toggle("character-display-grid", characterDisplayMode === "grid");
    updateCharacterDisplayModeButtons();

    if (!list.length) {
        wkRenderMarkup1120(container, `
            <div class="no-results">
                Персонажи не найдены.
            </div>
        `);
        container.__wkListHtml = null;
        wkCharacterNodes1120.delete(container);

        if (pagination) {
            wkRenderMarkup1120(pagination, "");
        }

        return;
    }

    const sorted = sortCharacters(list);
    const pageSize = getCharacterDisplayPageSize();
    if (characterDisplayMode === "grid") {
        characterGridLastPageSize = pageSize;
        scheduleWikiGridRecheck();
    }
    /* v591: страница привязана к позиции в списке. Если размер страницы временно сменился (сетка ещё не размечена после возврата из статьи),
       номер пересчитывается и потом возвращается обратно, а не зажимается навсегда (30 -> 18) */
    if (window.__cpA && window.__cpA.w === characterCurrentPage) {
        characterCurrentPage = Math.floor(window.__cpA.a / pageSize) + 1;
    } else {
        window.__cpA = { a: (characterCurrentPage - 1) * pageSize, w: 0 };
    }
    const totalPages = Math.ceil(sorted.length / pageSize);

    if (characterCurrentPage > totalPages) {
        characterCurrentPage = totalPages;
    }
    window.__cpA.w = characterCurrentPage;

    const startIndex =
        (characterCurrentPage - 1) * pageSize;

    const pageItems = sorted.slice(
        startIndex,
        startIndex + pageSize
    );

    const wkListHtml = pageItems.map(character => {
        const displayStatus =
            characterHasStatus(character.status, characterStatusFilter)
                ? (characterStatusFilter || getPrimaryCharacterStatus(character.status))
                : getPrimaryCharacterStatus(character.status);

        const statusClass =
            displayStatus
                ? getCharacterStatusClass(displayStatus)
                : "";

        const statusBadge = characterStatusBadge(character.status, displayStatus);
        const imageUrl = character.person_link && character.person_link !== "Нет"
            ? String(character.person_link).trim()
            : "";
        const nickname = character.nickname && character.nickname !== "Нет"
            ? String(character.nickname).trim()
            : "";
        const characterId = escapeAttribute(character.id);
        const characterName = escapeHTML(character.name);
        const cropYRaw = Number(character.person_image_position);
        const cropY = Number.isFinite(cropYRaw) ? Math.max(0, Math.min(100, cropYRaw)) : 50;
        const cropXRaw = Number(character.person_image_position_x);
        const cropX = Number.isFinite(cropXRaw) ? Math.max(0, Math.min(100, cropXRaw)) : 50;
        const cropZoomRaw = Number(character.person_image_zoom);
        const cropZoom = Number.isFinite(cropZoomRaw) ? Math.max(100, Math.min(250, cropZoomRaw)) : 100;

        if (characterDisplayMode === "grid") {
            const imageMarkup = imageUrl
                ? `
                    <img class="character-grid-image"
                         src="${escapeAttribute(imageUrl)}"
                         alt="${escapeAttribute(character.name)}"
                         style="object-position: ${cropX}% ${cropY}% !important; transform: scale(${cropZoom / 100}) !important; transform-origin: ${cropX}% ${cropY}% !important;"
                         loading="lazy" decoding="async"
                         data-wiki-fallbacks="${escapeAttribute(JSON.stringify(Array.isArray(character.person_link_fallbacks) ? character.person_link_fallbacks : []))}"
                         onerror="if(!window.__wikiTryPortraitImage(this)){this.style.display='none'; this.nextElementSibling.style.display='flex';}">
                    <div class="character-grid-image-fallback" style="display:none" aria-hidden="true">👤</div>
                  `
                : `<div class="character-grid-image-fallback" aria-hidden="true">👤</div>`;

            return `
                <div class="catalog-item-shell character-grid-shell">
                    <div class="character-item character-status-item character-grid-card ${statusClass}"
                         role="button" tabindex="0"
                         aria-label="Открыть статью: ${escapeAttribute(character.name)}"
                         onclick="openCharacterArticle('${characterId}')"
                         onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openCharacterArticle('${characterId}');}">
                        <div class="character-grid-image-wrap">${imageMarkup}</div>
                        <div class="character-grid-content">
                            <div class="character-name card-title" title="${escapeAttribute(character.name)}">${characterName}</div>
                            <div class="character-grid-status">${statusBadge || '<span class="character-grid-status-empty">Статус не указан</span>'}</div>
                        </div>
                    </div>
                    ${favoriteSideHTML("character", character.id)}
                </div>
            `;
        }

        return `
            <div class="catalog-item-shell">
                <div
                    class="character-item character-status-item ${statusClass}"
                    onclick="openCharacterArticle('${characterId}')"
                >
                    <div class="character-title-stack">
                        <div class="character-name card-title">
                            ${characterName}
                        </div>
                        ${nickname ? `
                            <div class="character-nickname">${escapeHTML(nickname)}</div>
                        ` : ""}
                    </div>
                    ${(statusBadge || character.filler) ? `
                        <div class="character-meta card-meta-right">
                            ${statusBadge || ""}
                        </div>
                    ` : ""}
                </div>
                ${favoriteSideHTML("character", character.id)}
            </div>
        `;
    }).join("");

    /* v542: если список не изменился, DOM не пересоздаём: иначе плашки статусов на карточках мигают (теряют цвет до новой раскраски) */
    const previousNodes = wkCharacterNodes1120.get(container);
    const liveNodes = Array.from(container.children);
    if (container.__wkListHtml !== wkListHtml || !previousNodes || !liveNodes.length ||
        previousNodes.length !== liveNodes.length || previousNodes.some((node,i) => node !== liveNodes[i])) {
        wkRenderMarkup1120(container, wkListHtml);
        container.__wkListHtml = wkListHtml;
        wkCharacterNodes1120.set(container, Array.from(container.children));
    }

    if (!pagination) {
        return;
    }

    if (totalPages <= 1) {
        wkRenderMarkup1120(pagination, "");
        return;
    }

    const buttons = [];

    buttons.push(`
        <button
            type="button"
            class="pagination-button"
            ${characterCurrentPage === 1 ? "disabled" : ""}
            onclick="setCharacterPage(${characterCurrentPage - 1})"
        >←</button>
    `);

    for (let page = 1; page <= totalPages; page++) {
        buttons.push(`
            <button
                type="button"
                class="pagination-button ${page === characterCurrentPage ? "active" : ""}"
                onclick="setCharacterPage(${page})"
            >${page}</button>
        `);
    }

    buttons.push(`
        <button
            type="button"
            class="pagination-button"
            ${characterCurrentPage === totalPages ? "disabled" : ""}
            onclick="setCharacterPage(${characterCurrentPage + 1})"
        >→</button>
    `);

    buttons.push(`
        <span class="pagination-info">
            ${ruCount(sorted.length, "персонаж", "персонажа", "персонажей")}
        </span>
    `);

    wkRenderMarkup1120(pagination, buttons.join(""));
}

/* ============================================================
   ПОИСК ПЕРСОНАЖЕЙ
   ============================================================ */

function getFilteredCharacters() {

    const query =
        document.getElementById("search").value
            .trim()
            .toLowerCase();

    return wkPublicRows1560(characters,'character').filter(character => {

        if (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(character,"character") : character.__wikiSpoiler) {
            return false;
        }

        if (
            characterStatusFilter &&
            !characterHasStatus(character.status, characterStatusFilter)
        ) {
            return false;
        }

        if (
            characterArcFilter !== "__all__" &&
            character.arc !== characterArcFilter
        ) {
            return false;
        }

        if (
            characterSagaFilter !== "__all__" &&
            character.saga !== characterSagaFilter
        ) {
            return false;
        }

        if (!query) {
            return true;
        }

        return (
            wkMatch1119(character,'name',[character.name],query)
            || (character.nickname && wkMatch1119(character,'nickname',[character.nickname],query))
            || (character.status && wkMatch1119(character,'status',[character.status],query))
        );
    });
}

function applyCharacterSearch(resetPage = true) {

    if (resetPage) {
        characterCurrentPage = 1;
    }

    if (window.__wkCatalogLazy1276?.("characters", "applyCharacterSearch")) return;
    const visibleCharacters = getFilteredCharacters();

    renderStats();

    renderCharacterList(
        visibleCharacters
    );
}

function setCharacterPage(page) {
    window.__cpA = null;
    const visibleCharacters = getFilteredCharacters();
    const total = Math.max(
        1,
        Math.ceil(visibleCharacters.length / getCharacterDisplayPageSize())
    );

    characterCurrentPage = Math.min(
        Math.max(1, page),
        total
    );

    renderStats();

    renderCharacterList(
        visibleCharacters
    );

    window.scrollTo(0, 0);
}

function setCharacterStatusFilter(status) {
    const nextStatus = status || "";
    characterStatusFilter =
        characterStatusFilter === nextStatus && nextStatus
            ? ""
            : nextStatus;
    characterCurrentPage = 1;

    const totalStats = document.getElementById("totalStats");
    if (totalStats) {
        totalStats.classList.toggle("active", !characterStatusFilter);
    }

    document.querySelectorAll(".status-stat-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.status === characterStatusFilter
        );
    });

    renderStats();

    renderCharacterList(
        getFilteredCharacters()
    );

    syncUrl();
}

/* ============================================================
   ОТКРЫТИЕ СТАТЬИ ПЕРСОНАЖА
   ============================================================ */

function setArticleViewMode(active) {
    document.body.classList.toggle("article-view-open", Boolean(active));

    /*
     * Поиск и фильтры должны физически исчезать при просмотре статьи.
     * Используем inline display здесь намеренно: switchTab() и старые
     * правила layout используют !important и могут иначе вернуть строку.
     * Остальную вёрстку и стили карточек это не затрагивает.
     */
    const catalogControls = document.querySelectorAll(
        ".section-search-row, .rewards-search-row, .section-filters-panel, #rewardsFiltersPanel"
    );

    catalogControls.forEach(element => {
        if (active) {
            element.dataset.articlePreviousDisplay = element.style.display || "";
            element.style.setProperty("display", "none", "important");
        } else {
            const previousDisplay = element.dataset.articlePreviousDisplay;
            element.style.removeProperty("display");
            if (previousDisplay) {
                element.style.display = previousDisplay;
            }
            delete element.dataset.articlePreviousDisplay;
        }
    });
}

let characterArticleBackTarget = "characters";

function openCharacterArticle(id, source = "characters") {

    characterArticleBackTarget =
        source === "rewards"
            ? "rewards"
            : source === "story"
                ? "story"
                : source === "fruits"
                    ? "fruits"
                    : source === "favorites" || source === "recent"
                        ? "favorites"
                        : "characters";

    const character =
        characterMap[id];

    if (!character || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(character,"character") : character.__wikiSpoiler)) {

        return;

    }

    recordRecentVisit("character", character.id);
    setArticleViewMode(true);

    let html = `

        <h1>

            ${escapeHTML(
                character.name
            )}

        </h1>
        ${wikiFillerBadge(character)}

    `;

    if (
        character.nickname &&
        character.nickname !== "Нет"
    ) {

        html += `

            <div class="nickname">

                «${escapeHTML(
                    character.nickname
                )}»

            </div>

        `;

    }

    if (
        character.person_link &&
        character.person_link !== "Нет"
    ) {
        html += makeInlineArticleImage(
            character.person_link,
            character.name,
            "character-appearance-image",
            character.person_link_fallbacks || []
        );
    }

    if (
        character.status &&
        character.status !== "Нет"
    ) {

        html += `

            <div class="article-section article-info-block">

                <h2>
                    Статус
                </h2>

                <div class="article-info-value character-article-status-list">
                    ${characterStatusBadges(character.status)}
                </div>

            </div>

        `;

    }

    if (
        (character.chapter && character.chapter !== "Нет") ||
        (character.episode && character.episode !== "Нет")
    ) {

        let appearanceParts = [];

        if (character.chapter && character.chapter !== "Нет") {
            appearanceParts.push(
                "Глава №" + escapeHTML(character.chapter)
            );
        }

        if (character.episode && character.episode !== "Нет") {
            appearanceParts.push(
                "Эпизод №" + escapeHTML(character.episode)
            );
        }

        html += `

            <div class="article-section article-info-block">

                <h2>
                    Появление
                </h2>

                <div class="article-info-value">
                    ${appearanceParts.join(" • ")}
                </div>

            </div>

        `;

    }

    html += wikiAppearanceContextHTML(character);

    if (
        character.description &&
        character.description !== "Нет"
    ) {

        html += `

            <div class="description-section">

                <h2>Описание</h2>

                <div class="article-text">${escapeHTML(
                    character.description.trim()
                )}</div>

            </div>

        `;

    }

    const fruitCards = [];
    const renderedFruitIds = new Set();

    const findFruitRecord = id => {
        const key = String(id || "").trim();
        if (!key) return null;
        return (typeof fruitMap !== "undefined" && fruitMap[key]) ||
            (Array.isArray(fruits) ? fruits.find(item => String(item.id ?? item.ID ?? "").trim() === key) : null) ||
            (typeof allRecords === "function" ? allRecords("fruit").find(item => String(item.id ?? item.ID ?? "").trim() === key) : null);
    };

    const addLinkedFruit = (fruitId, legacyDescription = "", legacyImage = "") => {
        const id = String(fruitId || "").trim();
        if (id && renderedFruitIds.has(id)) return;
        const record = findFruitRecord(id);

        // A globally spoiler-marked article is linkable in the editor, but none of
        // its name/image/description (nor legacy Excel text for that same relation)
        // may appear in the public character article. If the record is unavailable,
        // keep the old hard-coded spoiler IDs protected as a compatibility safeguard.
        if (id && ((record && !isPublicLinkedRecordVisible(record,"fruit")) || (!record && typeof hiddenFruitIds !== "undefined" && hiddenFruitIds.has(id)))) return;

        const readFruitField = (...keys) => {
            for (const key of keys) {
                const value = record?.[key];
                if (value !== undefined && value !== null && String(value).trim() && String(value).trim() !== "Нет") return String(value).trim();
            }
            return "";
        };
        const hasLinkedArticle = !!record;
        // A linked fruit article completely replaces the old Excel fruit text/image.
        // Do not fill missing article fields with stale legacy values.
        const name = hasLinkedArticle
            ? (readFruitField("name", "title", "Имя", "Название") || id || "Дьявольский плод")
            : (legacyDescription ? "Старые данные из Excel" : "");
        const image = hasLinkedArticle
            ? readFruitField("image", "link", "photo", "url", "Ссылка", "Ссылка на изображение")
            : String(legacyImage || "").trim();
        const description = hasLinkedArticle
            ? readFruitField("description", "Описание", "desc")
            : String(legacyDescription || "").trim();
        if (!name && !image && !description) return;
        if (id) renderedFruitIds.add(id);

        fruitCards.push(`
            <div class="character-fruit-entry">
                <div class="character-fruit-image">
                    ${image ? makeInlineArticleImage(image, name, "article-small-image") : ""}
                </div>
                <div class="character-fruit-details">
                    <div class="article-object-name">${escapeHTML(name || "Дьявольский плод")}</div>
                    ${description ? `<div class="character-fruit-description">${escapeHTML(description)}</div>` : ""}
                </div>
            </div>
        `);
    };

    const primaryFruitId = character.fruit_article_id || character.fruitArticleId || character.fruit_id || character.fruitId || character.fruit_article || "";
    const secondaryFruitId = character.fruit2_article_id || character.fruit2ArticleId || character.fruit2_id || character.fruit2Id || character.fruit2_article || "";
    const connectedIds = Array.isArray(character.connect)
        ? character.connect
        : String(character.connect || "").split(/[,;]+/).map(value => value.trim()).filter(Boolean);
    const connectedFruitIds = connectedIds.map(value => String(value || "").trim()).filter(id => !!findFruitRecord(id) || (!!id && typeof hiddenFruitIds !== "undefined" && hiddenFruitIds.has(id)));
    const hasDedicatedFruitId = !!(String(primaryFruitId || "").trim() || String(secondaryFruitId || "").trim());
    const hasOnlyConnectedFruitLinks = !hasDedicatedFruitId && connectedFruitIds.length > 0;

    // Per fruit slot, the selected article replaces the old Excel data. If the
    // only relation is in `connect`, suppress both legacy slots because it is not
    // possible to safely map a connected ID back to the old primary/secondary text.
    if (String(primaryFruitId || "").trim()) addLinkedFruit(primaryFruitId);

    if (String(secondaryFruitId || "").trim()) addLinkedFruit(secondaryFruitId);

    // Older imports sometimes stored the fruit ID only in `connect`.
    connectedFruitIds.forEach(id => addLinkedFruit(id));

    if (fruitCards.length) {
        html += `
            <div class="article-section character-fruits-section">
                <h2>Дьявольский плод</h2>
                ${fruitCards.join("")}
            </div>
        `;
    }

    const ships = [];

    if (character.ship && character.ship !== "Нет") {
        ships.push(`
            <div class="character-fruit-entry character-object-entry">
                <div class="character-fruit-image character-object-image">
                    ${makeInlineArticleImage(character.ship_link, character.ship, "article-small-image")}
                </div>
                <div class="character-fruit-details character-object-details">
                    <div class="article-object-name">${window.__wkArticleLink?window.__wkArticleLink(character.ship_article_id,character.ship):escapeHTML(character.ship)}</div>
                    ${String(character.ship_description || "").trim() ? `<div class="character-fruit-description character-object-description">${escapeHTML(String(character.ship_description).trim())}</div>` : ""}
                </div>
            </div>
        `);
    }

    if (character.ship2 && character.ship2 !== "Нет") {
        ships.push(`
            <div class="character-fruit-entry character-object-entry">
                <div class="character-fruit-image character-object-image">
                    ${makeInlineArticleImage(character.ship2_link, character.ship2, "article-small-image")}
                </div>
                <div class="character-fruit-details character-object-details">
                    <div class="article-object-name">${window.__wkArticleLink?window.__wkArticleLink(character.ship2_article_id,character.ship2):escapeHTML(character.ship2)}</div>
                    ${String(character.ship2_description || "").trim() ? `<div class="character-fruit-description character-object-description">${escapeHTML(String(character.ship2_description).trim())}</div>` : ""}
                </div>
            </div>
        `);
    }

    if (ships.length) {
        html += `
            <div class="article-section character-ships-section">
                <h2>Корабль</h2>
                ${ships.join("")}
            </div>
        `;
    }

    if (character.flag && character.flag !== "Нет") {
        html += `
            <div class="article-section character-flag-section">
                <h2>Команда</h2>
                <div class="character-fruit-entry character-object-entry">
                    <div class="character-fruit-image character-object-image">
                        ${makeInlineArticleImage(character.flag_link, character.flag, "article-small-image")}
                    </div>
                    <div class="character-fruit-details character-object-details">
                        <div class="article-object-name">${window.__wkArticleLink?window.__wkArticleLink(character.team_article_id,character.flag):escapeHTML(character.flag)}</div>
                        ${String(character.flag_description || "").trim() ? `<div class="character-fruit-description character-object-description">${escapeHTML(String(character.flag_description).trim())}</div>` : ""}
                    </div>
                </div>
            </div>
        `;
    }

    const favoriteContainer = document.getElementById(
        "characterArticleFavorite"
    );

    if (favoriteContainer) {
        favoriteContainer.innerHTML = favoriteButtonHTML(
            "character",
            character.id
        );
    }

    html += renderCharacterRewardSection(
        character.id
    );

    document.getElementById(
        "characterArticleContent"
    ).innerHTML = html;

    const backButton = document.getElementById(
        "characterArticleBackButton"
    );

    if (backButton) {

        backButton.textContent =
            characterArticleBackTarget === "rewards"
                ? "← Назад к наградам"
                : characterArticleBackTarget === "story"
                    ? "← Назад к сюжету"
                    : characterArticleBackTarget === "fruits"
                        ? "← Назад к плодам"
                        : characterArticleBackTarget === "favorites"
                            ? "← Назад к избранному"
                            : "← Назад к персонажам";

    }

    document.getElementById(
        "characterList"
    ).style.display = "none";

    document.getElementById(
        "characterPagination"
    ).style.display = "none";

    setArticleAccent(
        "characterArticle",
        getCharacterStatusAccent(character.status)
    );

    document.getElementById(
        "characterArticle"
    ).style.display = "block";

    const characterSearchRow = document.querySelector(
        "#charactersSection > .section-search-row"
    );

    if (characterSearchRow) {
        characterSearchRow.style.display = "none";
    }

    const characterFiltersPanel = document.getElementById(
        "charactersFiltersPanel"
    );

    if (characterFiltersPanel) {
        characterFiltersPanel.hidden = true;
    }

    const characterFiltersButton = document.getElementById(
        "charactersFiltersButton"
    );

    if (characterFiltersButton) {
        characterFiltersButton.setAttribute("aria-expanded", "false");
    }

    window.scrollTo(
        0,
        0
    );

}

function restoreCharacterCatalog() {

    const article = document.getElementById("characterArticle");
    const list = document.getElementById("characterList");
    const pagination = document.getElementById("characterPagination");
    const search = document.getElementById("search");
    const statsHeader = document.getElementById("totalStats");

    if (article) article.style.display = "none";
    if (list) list.style.display = "flex";
    if (pagination) pagination.style.display = "flex";
    const characterSearchRow = document.querySelector(
        "#charactersSection > .section-search-row"
    );

    if (characterSearchRow) {
        characterSearchRow.style.display = "flex";
    }

    if (statsHeader && statsHeader.parentElement) {
        statsHeader.parentElement.style.display = "block";
    }

    const characterStats = document.getElementById("stats");
    if (characterStats) {
        characterStats.style.display = "flex";
    }

    renderCharacterList(getFilteredCharacters());
}

function closeCharacterArticle() {
    setArticleViewMode(false);

    const target = characterArticleBackTarget;

    restoreCharacterCatalog();

    if (target === "rewards") {

        switchTab("rewards");

    } else if (target === "story") {

        switchTab("story");

    } else if (target === "fruits") {

        switchTab("fruits");

    } else if (target === "favorites") {

        switchTab("favorites");

    } else {

        switchTab("characters");

    }

    window.scrollTo(
        0,
        0
    );

}

/* ============================================================
   НАГРАДЫ
   ============================================================ */

function berrySymbolHTML() {
    return '<span class="berry-symbol" aria-hidden="true" title="Белли"></span>';
}

function formatReward(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return "0";

    }

    const number = Number(value);

    if (Number.isNaN(number)) {

        return escapeHTML(value);

    }

    return number.toLocaleString(
        "ru-RU",
        {
            maximumFractionDigits: 20
        }
    ).replace(/ /g, " ");

}

function fillRewardFilters() {

    const arcSelect =
        document.getElementById(
            "rewardArcFilter"
        );

    const sagaSelect =
        document.getElementById(
            "rewardSagaFilter"
        );

    // Списки заполнялись поверх уже сохранённых в файле пунктов — с каждым экспортом
    // арки и саги повторялись снова и снова. Перед заполнением оставляем только «Все».
    const keepArc = arcSelect.value, keepSaga = sagaSelect.value;
    [arcSelect, sagaSelect].forEach(select => {
        [...select.options].forEach(option => { if (option.value !== "__all__") option.remove(); });
    });
    const restoreChoice = (select, value) => {
        if ([...select.options].some(option => option.value === value)) select.value = value;
    };

    rewardArcOrder.forEach(
        arc => {

            const option =
                document.createElement(
                    "option"
                );

            option.value = arc;
            option.textContent = arc;

            arcSelect.appendChild(option);

        }
    );

    rewardSagaOrder.forEach(
        saga => {

            const option =
                document.createElement(
                    "option"
                );

            option.value = saga;
            option.textContent = saga;

            sagaSelect.appendChild(option);

        }
    );

    restoreChoice(arcSelect, keepArc);
    restoreChoice(sagaSelect, keepSaga);

}

function parseRewardInput(value) {

    if (value === null || value === undefined) {
        return null;
    }

    let text = String(value)
        .trim()
        .toLowerCase()
        .replace(/ /g, " ")
        .replace(/[ 	]+/g, " ");

    if (!text) {
        return null;
    }

    /* Разрешаем обычное число: 30000000, 30 000 000, 30.000.000. */
    const compactNumeric = text
        .replace(/(?<=[0-9])[ .](?=[0-9]{3}(?:[^0-9]|$))/g, "")
        .replace(/,/g, ".");

    const direct = Number(compactNumeric);
    if (Number.isFinite(direct)) {
        return direct;
    }

    /* Короткие русские обозначения: тыс., млн, млрд, трлн. */
    const match = text.match(/^([0-9]+(?:[.,][0-9]+)?)\s*(тыс(?:\.|яч)?|к|кк|млн|млн\.|млрд|млрд\.|трлн|трлн\.)?$/u);

    if (!match) {
        return null;
    }

    const base = Number(match[1].replace(",", "."));
    if (!Number.isFinite(base)) {
        return null;
    }

    const unit = (match[2] || "").split(".").join("");

    const multipliers = {
        "": 1,
        "тыс": 1_000,
        "тысяч": 1_000,
        "к": 1_000,
        "кк": 1_000_000,
        "млн": 1_000_000,
        "млрд": 1_000_000_000,
        "трлн": 1_000_000_000_000
    };

    return base * (multipliers[unit] || 1);

}

function getFilteredRewards() {

    const query =
        document.getElementById(
            "rewardSearch"
        )?.value
        .trim()
        .toLowerCase() || "";

    const sortType =
        document.getElementById(
            "rewardSort"
        )?.value || "desc";

    const arcFilter =
        document.getElementById(
            "rewardArcFilter"
        )?.value || "__all__";

    const sagaFilter =
        document.getElementById(
            "rewardSagaFilter"
        )?.value || "__all__";

    const minRewardRaw =
        document.getElementById(
            "rewardMinFilter"
        )?.value || "";

    const maxRewardRaw =
        document.getElementById(
            "rewardMaxFilter"
        )?.value || "";

    const minReward =
        parseRewardInput(minRewardRaw);

    const maxReward =
        parseRewardInput(maxRewardRaw);

    const useKA =
        !!document.getElementById(
            "kaToggle"
        )?.checked;

    const filtered =
        rewards.filter(
            item => {

                if (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(item,"reward") : item.__wikiSpoiler) return false;

                const arcMatches =
                    arcFilter === "__all__" ||
                    item.arc === arcFilter;

                const sagaMatches =
                    sagaFilter === "__all__" ||
                    item.saga === sagaFilter;

                const character =
                    characterMap[item.character_id];

                const nameMatches =
                    !query ||
                    (
                        character &&
                        wkMatch1119(character,'name',[character.name],query)
                    );

                const rewardNumber = Number(item.reward);

                const minRewardMatches =
                    minReward === null ||
                    Number.isNaN(minReward) ||
                    rewardNumber >= minReward;

                const maxRewardMatches =
                    maxReward === null ||
                    Number.isNaN(maxReward) ||
                    rewardNumber <= maxReward;

                return (
                    arcMatches &&
                    sagaMatches &&
                    nameMatches &&
                    minRewardMatches &&
                    maxRewardMatches
                );

            }
        );

    if (sortType === 'episode_asc' || sortType === 'episode_desc') return wkEpisodeSort1293(sortType,'rewards',filtered,'appearance_episode');
    return wkCachedSort1281('rewards',sortType,filtered,['reward','excel_order'],null,[],()=>{
    const rewardKeys = new Map();
    const valueOf = x => { if (!rewardKeys.has(x)) rewardKeys.set(x, Number(x.reward)); return rewardKeys.get(x); };
    filtered.sort(
        (a, b) => {

            const difference = valueOf(b) - valueOf(a);

            if (difference !== 0) {

                return sortType === "asc"
                    ? -difference
                    : difference;

            }

            return (
                a.excel_order -
                b.excel_order
            );

        }
    );

    return filtered;
    });
}

function applyRewardFilters(resetPage = false) {

    if (resetPage) {
        rewardCurrentPage = 1;
    }

    if (window.__wkCatalogLazy1276?.("rewards", "applyRewardFilters")) return;
    renderRewardList(
        getFilteredRewards()
    );
}

function formatRewardValue(value, useKA = false) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "0";
    }

    const number = Number(value);

    if (Number.isNaN(number)) {
        return escapeHTML(value);
    }

    const formatted =
        number.toLocaleString(
            "ru-RU",
            {
                maximumFractionDigits: 20
            }
        ).replace(/ /g, " ");

    return useKA
        ? formatted.replace(",", ".")
        : formatted;
}

function updateRewardDisplayModeButtons() {
    document.querySelectorAll("[data-reward-view-mode]").forEach(button => {
        const active = button.dataset.rewardViewMode === rewardDisplayMode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
    });
}

// Режим «Карточки» убран: остались «Список», «Постеры» и «Команды».
let rewardDisplayMode = "posters";
try {
    const savedRewardDisplayMode = localStorage.getItem("onePieceWikiRewardDisplayModeV2");
} catch (error) {}

function setRewardDisplayMode(mode) {
    rewardDisplayMode = "posters";
    try { localStorage.setItem("onePieceWikiRewardDisplayModeV2", rewardDisplayMode); } catch (error) {}
    rewardCurrentPage = 1;
    updateRewardDisplayModeButtons();
    applyRewardFilters();
}

function getRewardDisplayPageSize() {
    const usesPosterGrid = rewardDisplayMode === "grid" || rewardDisplayMode === "posters";
    if (!usesPosterGrid) return REWARDS_PER_PAGE;

    // На ПК одна страница в режимах «Карточки» и «Плакаты» показывает ровно два ряда.
    // Используем фактическое число колонок, когда сетка измерима.
    if (window.innerWidth > 760) {
        const container = document.getElementById("rewardsList");
        const renderedWidth = container ? container.getBoundingClientRect().width : 0;
        if (container && renderedWidth > 0) {
            const columnsCSS = window.getComputedStyle(container).gridTemplateColumns || "";
            const columns = columnsCSS.trim().split(/\s+/).filter(Boolean).length;
            if (columns > 0 && !columnsCSS.includes("auto-fill")) return columns * 2;
        }

        // Для скрытой вкладки считаем колонки по минимальной ширине карточки каждого режима.
        const section = document.getElementById("rewardsSection");
        const sectionRectWidth = section ? section.getBoundingClientRect().width : 0;
        const availableWidth = sectionRectWidth > 0
            ? sectionRectWidth
            : Math.min(window.innerWidth * 0.98, 1900);
        const minCardWidth = rewardDisplayMode === "posters" ? 125 : 175;
        const columns = Math.max(1, Math.floor((availableWidth + 12) / (minCardWidth + 12)));
        return columns * 2;
    }

    // На телефонах сохраняем прежний объём страницы.
    return 16;
}

let rewardGridResizeTimer = null;
let rewardGridLastPageSize = null;
window.addEventListener("resize", () => {
    if (rewardDisplayMode !== "grid" && rewardDisplayMode !== "posters") return;
    clearTimeout(rewardGridResizeTimer);
    rewardGridResizeTimer = setTimeout(() => {
        const nextPageSize = getRewardDisplayPageSize();
        if (nextPageSize !== rewardGridLastPageSize) {
            rewardGridLastPageSize = nextPageSize;
            applyRewardFilters();
        }
    }, 140);
});

function setRewardPage(page) {

    const list =
        getFilteredRewards();

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                list.length /
                getRewardDisplayPageSize()
            )
        );

    rewardCurrentPage =
        Math.min(
            Math.max(
                1,
                Number(page) || 1
            ),
            totalPages
        );

    renderRewardList(list);

    window.scrollTo(
        0,
        0
    );
}

function renderRewardPagination(totalPages, totalItems) {
    if (window.__wkTabLazy && window.__wkTabLazy('rewards', 'renderRewardPagination', arguments)) return;

    const pagination =
        document.getElementById(
            "rewardPagination"
        );

    if (!pagination) {
        return;
    }

    if (totalPages <= 1) {
        wkRenderMarkup1120(pagination, "");
        return;
    }

    const buttons = [];

    buttons.push(`
        <button
            type="button"
            class="pagination-button"
            ${rewardCurrentPage === 1 ? "disabled" : ""}
            onclick="setRewardPage(${rewardCurrentPage - 1})"
            aria-label="Предыдущая страница"
        >←</button>
    `);

    for (
        let page = 1;
        page <= totalPages;
        page++
    ) {

        buttons.push(`
            <button
                type="button"
                class="pagination-button ${page === rewardCurrentPage ? "active" : ""}"
                onclick="setRewardPage(${page})"
            >${page}</button>
        `);

    }

    buttons.push(`
        <button
            type="button"
            class="pagination-button"
            ${rewardCurrentPage === totalPages ? "disabled" : ""}
            onclick="setRewardPage(${rewardCurrentPage + 1})"
            aria-label="Следующая страница"
        >→</button>
    `);

    buttons.push(`
        <span class="pagination-info">
            ${ruCount(totalItems, "место", "места", "мест")}
        </span>
    `);

    wkRenderMarkup1120(pagination, buttons.join(""));
}

// v1574: current exposure = newest revealed reward per owner; the ranked list still includes history.
function wkRewardChronology1574(a,b){
    const num=v=>Number((String(v||'').match(/\d+/)||[])[0])||0;
    const ac=num(a.appearance_chapter),bc=num(b.appearance_chapter),ae=num(a.appearance_episode),be=num(b.appearance_episode);
    if(ac&&bc&&ac!==bc)return ac-bc;
    if(ae&&be&&ae!==be)return ae-be;
    const ai=rewardArcOrder.indexOf(a.arc),bi=rewardArcOrder.indexOf(b.arc);
    if(ai>=0&&bi>=0&&ai!==bi)return ai-bi;
    return (Number(a.excel_order)||0)-(Number(b.excel_order)||0);
}
function wkRewardTotals1574(rows){
    const latest=new Map();
    for(const r of rows){
        if(!isPublicLinkedRecordVisible(r,'reward')||!Number.isFinite(Number(r.reward))||Number(r.reward)<=0)continue;
        const id=String(r.character_id||''),c=characterMap[id];
        if(!id||!c||!isPublicLinkedRecordVisible(c,'character'))continue;
        if(!latest.has(id)||wkRewardChronology1574(latest.get(id),r)<=0)latest.set(id,r);
    }
    const out={active:0,frozen:0,activeCount:0,frozenCount:0};
    for(const r of latest.values()){
        const key=window.__wkRewardFrozen1574?.(r)?'frozen':'active';out[key]+=Number(r.reward);out[key+'Count']++;
    }
    return out;
}
window.__wkRewardTotals1574=()=>wkRewardTotals1574(rewards);
function wkRenderRewardTotals1574(){
    const el=document.getElementById('wkRewardStats');if(!el)return;
    const t=wkRewardTotals1574(rewards);
    wkRenderMarkup1120(el,`<div class="wk-reward-stat1574"><span>Действующие · ${t.activeCount}</span><strong>${berrySymbolHTML()}${formatReward(t.active)}</strong></div><div class="wk-reward-stat1574"><span>Замороженные · ${t.frozenCount}</span><strong>${berrySymbolHTML()}${formatReward(t.frozen)}</strong></div><small>Последняя раскрытая награда каждого персонажа · без учёта фильтров</small>`);
}

function renderRewardList(list) {
    if (window.__wkTabLazy && window.__wkTabLazy('rewards', 'renderRewardList', arguments)) return;

    list = (Array.isArray(list) ? list : []).filter(item => !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(item,"reward") : item.__wikiSpoiler));

    const container = document.getElementById("rewardsList");
    if (!container) return;

    wkRenderRewardTotals1574();
    const useKA = !!document.getElementById("kaToggle")?.checked;

    // Apply the view class before calculating page size so computed Grid columns are current.
    container.classList.toggle("reward-display-grid", rewardDisplayMode === "grid");
    container.classList.toggle("reward-display-posters", rewardDisplayMode === "posters");
    updateRewardDisplayModeButtons();
    const pageSize = getRewardDisplayPageSize();
    if (rewardDisplayMode === "grid" || rewardDisplayMode === "posters") {
        rewardGridLastPageSize = pageSize;
        if (typeof scheduleWikiGridRecheck === "function") scheduleWikiGridRecheck();
    }

    if (!list.length) {
        wkRenderMarkup1120(container, `<div class="no-results">Награды не найдены.</div>`);
        const pagination = document.getElementById("rewardPagination");
        if (pagination) wkRenderMarkup1120(pagination, "");
        return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    rewardCurrentPage = Math.min(rewardCurrentPage, totalPages);
    const startIndex = (rewardCurrentPage - 1) * pageSize;
    const pageItems = list.slice(startIndex, startIndex + pageSize);

    // Совпадающие суммы получают одинаковое место: 1, 2, 2, 4.
    const placeByIndex = wkRewardPlaces1120(list, startIndex, pageItems.length);

    const markup1120 = pageItems.map((item, pageIndex) => {
        const character = characterMap[item.character_id];
        const characterName = character
            ? escapeHTML(character.name)
            : `⚠️ ID «${escapeHTML(item.character_id)}» не найден`;
        const characterTitle = character
            ? escapeAttribute(character.name || "")
            : escapeAttribute(`ID ${item.character_id || ""}`);

        // The image belongs to this bounty record, not the character's main article.
        const rewardImageRaw = String(item.reward_image || "").trim();
        const rewardImage = /^(https?:\/\/|data:image\/)/i.test(rewardImageRaw) ? rewardImageRaw : "";
        const rewardImageHTML = rewardImage
            ? `<div class="reward-card-image-wrap"><img class="reward-card-image" src="${escapeAttribute(rewardImage)}" alt="Изображение награды: ${characterName}" loading="lazy" decoding="async" onerror="this.parentElement.classList.add('is-unavailable');this.remove()"></div>`
            : `<div class="reward-card-image-wrap is-placeholder" aria-label="Изображение награды не задано">💰</div>`;
        const rewardGridImageHTML = rewardImage
            ? `<img class="reward-card-image reward-grid-image" src="${escapeAttribute(rewardImage)}" alt="Изображение награды: ${characterName}" loading="lazy" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/><div class="reward-grid-image-fallback" style="display:none" aria-hidden="true">💰</div>`
            : `<div class="reward-grid-image-fallback" aria-hidden="true">💰</div>`;

        const value = useKA ? item.ka : item.reward;
        const itemId = escapeAttribute(item.character_id);
        const itemClass = character ? "character-item reward-item-link" : "character-item";
        const clickHandler = character
            ? `data-character-id="${itemId}" onclick="openCharacterFromRewards(this.dataset.characterId)"`
            : "";
        const place = placeByIndex[pageIndex] || startIndex + pageIndex + 1;
        const placeClass = place === 1
            ? "reward-place-gold"
            : place === 2
                ? "reward-place-silver"
                : place === 3
                    ? "reward-place-bronze"
                    : "reward-place-standard";
        const arcText = item.arc && item.arc !== "Нет" ? String(item.arc) : "Арка не указана";
        const arcHTML = item.arc && item.arc !== "Нет"
            ? `<div class="reward-item-arc">${escapeHTML(item.arc)}</div>`
            : "";
        const frozen=!!window.__wkRewardFrozen1571?.(item);
        const frozenClass=frozen?' wk-reward-frozen1571':'';
        const frozenLabel=frozen?'<span class="wk-frozen-label1571" title="Награда заморожена">Заморожена</span>':'';
        const amountHTML=`${useKA ? "" : berrySymbolHTML()}${formatRewardValue(value, useKA)}`;
        const rewardValueHTML=frozen?`<s class="wk-frozen-amount1571">${amountHTML}</s>${frozenLabel}`:amountHTML;

        if (rewardDisplayMode === "posters") {
            const wpHTML = typeof window.__wkPosterHTML === "function" ? window.__wkPosterHTML(item) : '<div class="wk-wp is-nophoto" data-wp-pending="1"></div>';
            return `
                <div class="${itemClass} reward-ranked-item reward-poster-card wk-gen-poster ${placeClass}${frozenClass}"
                     ${clickHandler} data-reward-id="${escapeAttribute(item.id)}"
                     role="${character ? "button" : "group"}"
                     ${character ? 'tabindex="0"' : ""}
                     aria-label="${character ? `Место ${place}. Открыть статью: ${characterTitle}` : `Место ${place}: ${characterTitle}`}" title="Место ${place}">
                    <div class="reward-poster-rank-badge">${place}</div>
                    <div class="reward-poster-image-wrap">${wpHTML}${frozenLabel}</div>
                </div>
            `;
        }

        if (rewardDisplayMode === "grid") {
            return `
                <div class="${itemClass} reward-ranked-item reward-grid-card ${placeClass}${frozenClass}"
                     ${clickHandler}
                     role="${character ? "button" : "group"}"
                     ${character ? 'tabindex="0"' : ""}
                     aria-label="${character ? `Открыть статью: ${characterTitle}` : characterTitle}">
                    <div class="reward-grid-rank-badge">${place}</div>
                    <div class="reward-grid-image-wrap">${rewardGridImageHTML}</div>
                    <div class="reward-grid-content">
                        <div class="character-name card-title reward-grid-title" title="${characterTitle}">${characterName}</div>
                        <div class="reward-grid-arc" title="${escapeAttribute(arcText)}">${escapeHTML(arcText)}</div>
                        ${wikiFillerBadge(item)}
                        <div class="reward-grid-value">${rewardValueHTML}</div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="${itemClass} reward-ranked-item ${placeClass}${frozenClass}" ${clickHandler}>
                <div class="reward-rank">
                    <span class="reward-rank-number">${place}</span>
                </div>
                <div class="reward-item-content">
                    <div class="character-name">${characterName}</div>
                    ${arcHTML}
                    ${wikiFillerBadge(item)}
                </div>
                <div class="reward-item-value">
                    <span class="reward-value">${rewardValueHTML}</span>
                </div>
            </div>
        `;
    }).join("");

    // Generated posters can have extra renderer state; retain their original full refresh.
    if (rewardDisplayMode === "posters") container.innerHTML = markup1120;
    else wkRenderMarkup1120(container, markup1120);
    renderRewardPagination(totalPages, list.length);
}

/* ============================================================
   ПЛОДЫ
   ============================================================ */

function getFruitOwnerIds(value) {

    if (!value || value === "Нет") {
        return [];
    }

    return String(value)
        .split(",")
        .map(id => id.trim())
        .filter(Boolean);
}

function isPublicLinkedRecordVisible(record, type) {
    if (!record || record.__wikiDraft===true || String(record.__wikiDraft).toLowerCase()==='true') return false;
    if (window.__wikiHasHiddenSpoilerContent) return !window.__wikiHasHiddenSpoilerContent(record, type);
    if (window.__wikiIsSpoilerActive) return !window.__wikiIsSpoilerActive(record, type);
    return !record.__wikiSpoiler && !(Array.isArray(record.__wikiFieldSpoilers) && record.__wikiFieldSpoilers.length);
}

/* v1560: one public view for search, navigation, stats and legacy UI. */
function wkPublicRows1560(rows,type){return wikiUniqueArticleRows1205(rows).filter(r=>isPublicLinkedRecordVisible(r,type));}
function wkPublicRecord1560(type,id){
    const rows=type==='character'?characters:type==='fruit'?fruits:type==='useful'?usefulArticles:type==='story'||type==='arc'?storyArcs:type==='reward'?rewards:[];
    const r=wikiArticleTarget1205(rows,id);return isPublicLinkedRecordVisible(r,type==='arc'?'story':type)?r:null;
}
function wkPublicPair1560(a,b){return !!a&&!!b&&(!window.__wkLinkOpen1555||window.__wkLinkOpen1555(a.__wikiRaw||a,b.__wikiRaw||b));}
window.__wkPublicRecord1560=wkPublicRecord1560;
window.__wkPublicPair1560=wkPublicPair1560;
window.__wkPublicCounts1560=()=>({character:wkPublicRows1560(characters,'character').length,story:wkPublicRows1560(storyArcs,'story').length,fruit:wkPublicRows1560(fruits,'fruit').length,reward:wkPublicRows1560(rewards,'reward').length,useful:wkPublicRows1560(usefulArticles,'useful').length});
function wkSearchFruitNames1560(c,fruitIndex){
    const ids=new Set([c.fruit_article_id,c.fruit2_article_id,...wikiLinkIds1205(c.connect)].filter(Boolean));
    return [...ids].map(id=>fruitIndex.get(String(id))).filter(f=>f&&wkPublicPair1560(c,f)).map(f=>f.name||'').filter(Boolean).join(' ');
}
function getFruitOwnerDisplay(value) {
    const ids = getFruitOwnerIds(value);
    if (!ids.length) return { text: "Владелец не указан", visibleOwners: [], hiddenOwners: 0 };
    const visibleOwners = [];
    let hiddenOwners = 0;
    ids.forEach(ownerId => {
        const owner = characterMap[ownerId] || (Array.isArray(characters) ? characters.find(x => String(x.id) === String(ownerId)) : null);
        if (!owner) return; // Не раскрываем неизвестный ID в публичном интерфейсе.
        if (!isPublicLinkedRecordVisible(owner, 'character')) {
            hiddenOwners++;
            return;
        }
        visibleOwners.push({ id: String(ownerId), name: String(owner.name || '').trim() });
    });
    const names = visibleOwners.map(x => x.name).filter(Boolean);
    let text = names.join(' / ');
    if (hiddenOwners && names.length) text += ' / и другие пока не раскрыты';
    else if (hiddenOwners) text = 'Владелец пока не раскрыт';
    else if (!text) text = 'Владелец не указан';
    return { text, visibleOwners, hiddenOwners };
}

function renderFruitOwner(ownerId) {
    if (!ownerId || ownerId === "Нет") return "";
    const owner = characterMap[ownerId];
    if (!owner) return '';
    if (!isPublicLinkedRecordVisible(owner, 'character')) {
        return '<span class="fruit-owner-hidden">Владелец пока не раскрыт</span>';
    }
    const safeId = encodeURIComponent(ownerId);
    return `
        <button class="fruit-owner-link"
            onclick="event.stopPropagation(); openCharacterFromFruits(decodeURIComponent('${safeId}'))">
            ${escapeHTML(owner.name)}
        </button>
    `;
}

function fruitAppearanceNumber(value) {
    if (value === null || value === undefined || value === "") {
        return -1;
    }

    const match = String(value).replace(/ /g, "").match(/[0-9]+/);
    if (!match) {
        return -1;
    }

    const number = parseInt(match[0], 10);
    return Number.isNaN(number) ? -1 : number;
}

function sortFruitsByAppearanceDesc(list) {
    return wkCachedSort1281('fruits','appearance',list,['appearance','excel_order'],null,[],()=>sortFruitsFresh1281(list));
}
function sortFruitsFresh1281(list) {
    const keys = new Map();
    const orderOf = x => { if (!keys.has(x)) keys.set(x, fruitAppearanceNumber(x.appearance)); return keys.get(x); };
    return [...list].sort((a, b) => {
        const difference = orderOf(b) - orderOf(a);

        if (difference !== 0) {
            return difference;
        }

        return (a.excel_order || 0) - (b.excel_order || 0);
    });
}

function wikiFruitSpoilerAuditModeActive() {
    try {
        const mode = window.__wikiSpoilerAuditMode;
        return mode === true || (typeof mode === "function" && mode() === true);
    } catch (error) {
        return false;
    }
}

function fruitIsHiddenBySpoiler(fruit) {
    // В режиме проверки спойлеров каталог показывает все записи,
    // даже если обычный публичный фильтр скрывает их по прогрессу.
    if (wikiFruitSpoilerAuditModeActive()) return false;
    return !!(window.__wikiIsSpoilerActive
        ? window.__wikiIsSpoilerActive(fruit, "fruit")
        : fruit && fruit.__wikiSpoiler);
}

function getFilteredFruits() {

    const filter =
        document.getElementById("fruitTypeFilter")?.value || "__all__";

    const query =
        document.getElementById("fruitSearch")?.value
            .trim()
            .toLowerCase() || "";

    const filtered = wkPublicRows1560(fruits,'fruit').filter(fruit => {

        if (fruitIsHiddenBySpoiler(fruit)) return false;

        const typeMatches =
            filter === "__all__" ||
            fruit.type === filter;

        if (!typeMatches) {
            return false;
        }

        if (!query) {
            return true;
        }

        const fruitNameMatches =
            wkMatch1119(fruit,'name',[String(fruit.name || "")],query);

        if (fruitNameMatches) return true;
        const ownerMatches =
            getFruitOwnerIds(fruit.owner)
                .some(ownerId => {
                    const owner = characterMap[ownerId];
                    return owner && isPublicLinkedRecordVisible(owner, 'character') && wkPublicPair1560(fruit,owner) &&
                        wkMatch1119(owner,'ownerName',[String(owner.name || "")],query);
                });

        return fruitNameMatches || ownerMatches;
    });

    return sortFruitsByAppearanceDesc(filtered);
}

function renderFruitStats() {
    if (window.__wkTabLazy && window.__wkTabLazy('fruits', 'renderFruitStats', arguments)) return;

    const stats =
        document.getElementById("fruitStats");

    if (!stats) {
        return;
    }

    // Общая статистика не должна уменьшаться при выборе типа или поиске.
    const visibleFruits = wkPublicRows1560(fruits,'fruit');
    const counts = {};

    visibleFruits.forEach(fruit => {
        const type = String(fruit.type || "").trim();
        if (!type || type === "Нет") {
            return;
        }
        counts[type] = (counts[type] || 0) + 1;
    });

    const activeFilter =
        document.getElementById("fruitTypeFilter")?.value || "__all__";

    const fruitTypes = ["Парамеция", "Логия", "Зоан"]
        .filter(type => counts[type] !== undefined);

    const mobileFruitTotal = document.getElementById("mobileFruitTotalCount");
    const mobileFruitSelect = document.getElementById("mobileFruitTypeFilter");
    if (mobileFruitTotal) {
        if (mobileFruitTotal.textContent !== `Всего плодов: ${visibleFruits.length}`) mobileFruitTotal.textContent = `Всего плодов: ${visibleFruits.length}`;
    }
    if (mobileFruitSelect) {
        wkRenderMarkup1120(mobileFruitSelect, `<option value="__all__">Все типы плодов</option>` + fruitTypes.map(type =>
            `<option value="${escapeAttribute(type)}">${escapeHTML(type)}: ${counts[type]}</option>`
        ).join(""));
        mobileFruitSelect.value = activeFilter;
    }

    stats.innerHTML = `
        <button
            type="button"
            class="stat stat-button fruit-stat-button ${activeFilter === "__all__" ? "active" : ""}"
            style="--fruit-accent: #8b806b"
            onclick="setFruitTypeFilter('__all__')"
            title="Показать все плоды"
        >
            Всего плодов:&nbsp;<strong>${visibleFruits.length}</strong>
        </button>

        ${fruitTypes.map(type => `
            <button
                type="button"
                class="stat stat-button fruit-stat-button ${fruitTypeClass(type)} ${activeFilter === type ? "active" : ""}" data-fruit-type="${escapeAttribute(type)}"
                style="--fruit-accent: ${getFruitTypeAccent(type)}"
                onclick="setFruitTypeFilter('${escapeAttribute(type)}')"
                title="Показать только ${escapeHTML(type)}"
            >
                ${escapeHTML(type)}:&nbsp;<strong>${counts[type]}</strong>
            </button>
        `).join("")}
    `;
}

function fruitTypeClass(type) {
    const value = String(type || '').split(/[,;\n\r]+/).map(x => x.trim()).filter(Boolean)[0] || '';
    const normalized = value.toLocaleLowerCase('ru');
    if (normalized === 'парамеция') return 'param';
    if (normalized === 'логия') return 'logia';
    if (normalized === 'зоан') return 'zoan';
    if (!value || value === 'Нет' || value === '-') return 'untyped';
    return `custom-${wikiAccentNameSuffix(value)}`;
}

function fruitTypeBadge(type) {
    const value = String(type || '').trim();
    const className = fruitTypeClass(value);
    if (!value || value === 'Нет' || value === '-') return '';
    return `
        <span class="fruit-type-badge fruit-type-${className}">
            ${escapeHTML(value)}
        </span>
    `;
}

function setFruitTypeFilter(type) {
    const select = document.getElementById("fruitTypeFilter");

    if (!select) {
        return;
    }

    const nextType = type || "__all__";
    const currentType = select.value || "__all__";
    select.value = currentType === nextType && nextType !== "__all__"
        ? "__all__"
        : nextType;
    fruitCurrentPage = 1;
    renderFruitStats();
    applyFruitFilter();
}

function applyFruitFilter() {
    if (window.__wkCatalogLazy1276?.("fruits", "applyFruitFilter")) return;

    const filtered = getFilteredFruits();

    renderFruitStats();

    const pageSize = typeof getFruitDisplayPageSize === "function"
        ? getFruitDisplayPageSize()
        : FRUITS_PER_PAGE;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    if (fruitCurrentPage > totalPages) {
        fruitCurrentPage = totalPages;
    }

    renderFruitList(filtered);
}

function setFruitPage(page) {

    const filtered = getFilteredFruits();
    const pageSize = typeof getFruitDisplayPageSize === "function" ? getFruitDisplayPageSize() : FRUITS_PER_PAGE;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    fruitCurrentPage = Math.min(
        Math.max(1, Number(page) || 1),
        totalPages
    );

    renderFruitStats();
    renderFruitList(filtered);
    window.scrollTo(0, 0);
    syncUrl();
}

function renderFruitPagination(totalPages, totalItems) {
    if (window.__wkTabLazy && window.__wkTabLazy('fruits', 'renderFruitPagination', arguments)) return;
    const pagination = document.getElementById("fruitPagination");
    if (!pagination) return;
    if (totalPages <= 1) {
        wkRenderMarkup1120(pagination, "");
        pagination.style.display = "none";
        return;
    }
    // Портативные HTML-файлы могут содержать style="display:none"
    // от прежнего состояния каталога. Явно показываем навигацию, когда страниц больше одной.
    pagination.style.display = "flex";
    const buttons = [];
    buttons.push(`<button type="button" class="pagination-button" ${fruitCurrentPage === 1 ? "disabled" : ""} onclick="setFruitPage(${fruitCurrentPage - 1})" aria-label="Предыдущая страница">←</button>`);
    for (let page = 1; page <= totalPages; page++) {
        buttons.push(`<button type="button" class="pagination-button ${page === fruitCurrentPage ? "active" : ""}" onclick="setFruitPage(${page})">${page}</button>`);
    }
    buttons.push(`<button type="button" class="pagination-button" ${fruitCurrentPage === totalPages ? "disabled" : ""} onclick="setFruitPage(${fruitCurrentPage + 1})" aria-label="Следующая страница">→</button>`);
    buttons.push(`<span class="pagination-info">${ruCount(totalItems, "плод", "плода", "плодов")}</span>`);
    wkRenderMarkup1120(pagination, buttons.join(""));
}

function updateFruitDisplayModeButtons() {
    document.querySelectorAll("[data-fruit-view-mode]").forEach(button => {
        const active = button.dataset.fruitViewMode === fruitDisplayMode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
    });
}

let fruitDisplayMode = "grid";
try {
    const savedFruitDisplayMode = localStorage.getItem("onePieceWikiFruitDisplayModeV2");
} catch (error) {}

function setFruitDisplayMode(mode) {
    fruitDisplayMode = "grid";
    try { localStorage.setItem("onePieceWikiFruitDisplayModeV2", fruitDisplayMode); } catch (error) {}
    fruitCurrentPage = 1;
    updateFruitDisplayModeButtons();
    applyFruitFilter();
}

function getFruitDisplayPageSize() {
    if (fruitDisplayMode !== "grid") return FRUITS_PER_PAGE;

    // На ПК показываем ровно два ряда карточек плодов; учитываем реальное число CSS-колонок.
    if (window.innerWidth > 760) {
        const container = document.getElementById("fruitsList");
        const renderedWidth = container ? container.getBoundingClientRect().width : 0;
        if (container && renderedWidth > 0) {
            const columnsCSS = window.getComputedStyle(container).gridTemplateColumns || "";
            const columns = columnsCSS.trim().split(/\s+/).filter(Boolean).length;
            if (columns > 0 && !columnsCSS.includes("auto-fill") && !columnsCSS.includes("none")) {
                return columns * 3;
            }
        }

        // Резервный расчёт, когда вкладка скрыта и сетка ещё нельзя измерить.
        const section = document.getElementById("fruitsSection");
        const sectionWidth = section ? section.getBoundingClientRect().width : 0;
        const availableWidth = sectionWidth > 0
            ? sectionWidth
            : Math.max(190, Math.min(window.innerWidth - 40, 1900));
        const columns = Math.max(1, Math.floor((availableWidth + 12) / (190 + 12)));
        return columns * 3;
    }

    // На мобильных устройствах сохраняем прежний объём страницы.
    return 16;
}

let fruitGridResizeTimer = null;
let fruitGridLastPageSize = null;
window.addEventListener("resize", () => {
    if (fruitDisplayMode !== "grid") return;
    clearTimeout(fruitGridResizeTimer);
    fruitGridResizeTimer = setTimeout(() => {
        const nextPageSize = getFruitDisplayPageSize();
        if (nextPageSize !== fruitGridLastPageSize) {
            fruitGridLastPageSize = nextPageSize;
            applyFruitFilter();
        }
    }, 140);
});

function renderFruitList(list) {
    if (window.__wkTabLazy && window.__wkTabLazy('fruits', 'renderFruitList', arguments)) return;
    list = (Array.isArray(list) ? list : []).filter(fruit => !fruitIsHiddenBySpoiler(fruit));
    const container = document.getElementById("fruitsList");
    const pagination = document.getElementById("fruitPagination");
    if (!container) return;

    // Use delegated handlers for both fruit layouts. This avoids brittle inline
    // URL decoding and ensures card clicks use the globally guarded article opener.
    if (!container.__wikiFruitArticleEventsBound) {
        // Флаг держим в памяти, а не в атрибуте: атрибут попадал в экспортированный HTML,
        // и после загрузки обработчики больше не подключались.
        container.__wikiFruitArticleEventsBound = true;
        container.removeAttribute("data-fruit-article-events-bound");
        const openFruitFromCard = card => {
            const articleId = card && card.dataset ? card.dataset.fruitId : "";
            if (!articleId) return;
            const opener = window.openFruitArticle;
            if (typeof opener === "function") opener.call(window, articleId, "fruits");
        };
        container.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " ") return;
            const card = event.target.closest(".fruit-item[data-fruit-id]");
            if (card && container.contains(card)) {
                event.preventDefault();
                openFruitFromCard(card);
            }
        });
    }

    container.classList.toggle("fruit-display-grid", fruitDisplayMode === "grid");
    updateFruitDisplayModeButtons();

    if (!list.length) {
        wkRenderMarkup1120(container, `<div class="no-results">Плоды не найдены.</div>`);
        if (pagination) wkRenderMarkup1120(pagination, "");
        return;
    }

    const pageSize = getFruitDisplayPageSize();
    if (fruitDisplayMode === "grid") {
        fruitGridLastPageSize = pageSize;
        if (typeof scheduleWikiGridRecheck === "function") scheduleWikiGridRecheck();
    }
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    if (fruitCurrentPage > totalPages) fruitCurrentPage = totalPages;
    const startIndex = (fruitCurrentPage - 1) * pageSize;
    const pageItems = list.slice(startIndex, startIndex + pageSize);

    wkRenderMarkup1120(container, pageItems.map(fruit => {
        const ownerInfo = getFruitOwnerDisplay(fruit.owner);
        const ownerNames = ownerInfo.visibleOwners.map(owner => escapeHTML(owner.name)).filter(Boolean);
        const fruitTitle = escapeHTML(fruit.name || "Без названия");
        const ownerText = ownerInfo.text;
        const typeText = fruit.type && fruit.type !== "Нет" ? fruit.type : "Тип не указан";
        const typeMeta = fruit.type && fruit.type !== "Нет" ? fruitTypeBadge(fruit.type) : `<span class="fruit-grid-type-empty">Тип не указан</span>`;
        const imageUrl = fruit.image && fruit.image !== "Нет" ? String(fruit.image).trim() : "";
        const safeId = encodeURIComponent(fruit.id);

        if (fruitDisplayMode === "grid") {
            const fy=Number(fruit.image_position),fx=Number(fruit.image_position_x),fz=Number(fruit.image_zoom);
            const cropY=Number.isFinite(fy)?Math.max(0,Math.min(100,fy)):50,cropX=Number.isFinite(fx)?Math.max(0,Math.min(100,fx)):50,cropZoom=Number.isFinite(fz)?Math.max(100,Math.min(250,fz)):100;
            const cropStyle=`object-position:${cropX}% ${cropY}% !important;transform:scale(${cropZoom/100}) !important;transform-origin:${cropX}% ${cropY}% !important;`;
            const imageMarkup = imageUrl
                ? `<img class="fruit-grid-image" src="${escapeAttribute(imageUrl)}" alt="${escapeAttribute(fruit.name || "Плод")}" style="${cropStyle}" loading="lazy" decoding="async" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="fruit-grid-image-fallback" style="display:none" aria-hidden="true">🍎</div>`
                : `<div class="fruit-grid-image-fallback" aria-hidden="true"></div>`;
            return `<div class="catalog-item-shell fruit-grid-shell"><div class="character-item fruit-item fruit-border-${fruitTypeClass(fruit.type)} fruit-grid-card" role="button" tabindex="0" aria-label="Открыть статью: ${escapeAttribute(fruit.name || "Плод")}" data-fruit-id="${escapeAttribute(String(fruit.id))}" onclick="openFruitArticle(decodeURIComponent(this.dataset.fruitId), 'fruits')"><div class="fruit-grid-image-wrap">${imageMarkup}</div><div class="fruit-grid-content"><div class="character-name card-title fruit-grid-title" title="${escapeAttribute(fruit.name || "Без названия")}"><span class="fruit-grid-title-text">${fruitTitle}</span></div><div class="fruit-grid-owner" title="${escapeAttribute(ownerText)}">${ownerText}</div><div class="fruit-grid-type">${typeMeta}${wikiFillerBadge(fruit)}</div></div></div>${favoriteSideHTML("fruit", fruit.id)}</div>`;
        }

        return `<div class="catalog-item-shell"><div class="character-item fruit-item fruit-border-${fruitTypeClass(fruit.type)}" data-fruit-id="${escapeAttribute(String(fruit.id))}" role="button" tabindex="0" onclick="openFruitArticle(decodeURIComponent(this.dataset.fruitId), 'fruits')"><div class="fruit-title-stack character-title-stack"><div class="character-name card-title">${fruitTitle}</div><div class="fruit-owner-nickname character-nickname">${escapeHTML(ownerText)}</div></div><div class="character-meta fruit-meta card-meta-right">${typeMeta}${wikiFillerBadge(fruit)}</div></div>${favoriteSideHTML("fruit", fruit.id)}</div>`;
    }).join(""));

    renderFruitPagination(totalPages, list.length);
}

function makeFruitCharacterLink(name, url, articleId) {

    if (!name || name === "Нет") {
        return "";
    }

    const safeName = escapeHTML(name);

    if (url && url !== "Нет") {
        const safeUrl = escapeAttribute(url);
        return `
            <div class="icon-link fruit-character-link">
                <a
                    class="object-icon"
                    href="#"
                    data-image-url="${safeUrl}"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        openImageViewer(this.dataset.imageUrl);
                    "
                    title="Открыть изображение"
                >
                    🍎
                </a>
                <span>${safeName}</span>
            </div>
        `;
    }

    return `
        <div class="icon-link fruit-character-link">
            <span class="object-icon">🍎</span>
            <span>${safeName}</span>
        </div>
    `;
}

function makeFruitArticleLink(id) {

    if (!id || id === "Нет") {
        return "";
    }

    if (!fruitMap[id]) {
        return `
            <span class="fruit-article-link" title="Статья плода не найдена">
                Статья
            </span>
        `;
    }

    const safeId = encodeURIComponent(id);

    return `
        <a
            href="#"
            class="fruit-article-link"
            onclick="
                event.preventDefault();
                event.stopPropagation();
                openFruitArticle(
                    decodeURIComponent('${safeId}'),
                    'characters'
                );
            "
        >Статья</a>
    `;
}

function formatRewardRank(item) {
    // Derive rank from the same global bounty collection used by the Rewards tab.
    // No manually maintained rank fields: new/edited awards automatically change
    // both the position and the total number of entries in the current top.
    const source = Array.isArray(rewards) ? rewards : [];
    const ranked = source
        .filter(entry => {
            if (!entry || !isPublicLinkedRecordVisible(entry, 'reward') || !Number.isFinite(Number(entry.reward)) || Number(entry.reward) <= 0) return false;
            const character=characterMap[String(entry.character_id||'')];
            return !character || isPublicLinkedRecordVisible(character,'character');
        })
        .slice()
        .sort((a, b) => {
            const difference = Number(b.reward) - Number(a.reward);
            if (difference !== 0) return difference;
            return (Number(a.excel_order) || 0) - (Number(b.excel_order) || 0);
        });

    const itemId = String(item?.id ?? '').trim();
    const amount = Number(item?.reward);
    if (!itemId || !Number.isFinite(amount) || amount <= 0) return '';

    // Identify the exact award by its ID, not merely by its owner/amount.
    const matched = ranked.find(entry => String(entry.id ?? '').trim() === itemId);
    if (!matched) return '';

    // Sports ranking (the Rewards tab uses the same rule): 1, 2, 2, 4.
    const rank = 1 + ranked.filter(entry => Number(entry.reward) > amount).length;
    const total = ranked.length;
    return `<div class="character-meta reward-rank-meta">Место в топе: <strong>${rank}</strong> из ${total}</div>`;
}
function renderCharacterRewardSection(characterId) {

    const history = rewards
         .filter(item => item.character_id === characterId && isPublicLinkedRecordVisible(item, 'reward'))
        .slice()
        .sort(wkRewardChronology1574);

    if (!history.length) return "";

    // Цвета арки и саги в истории наград берём из пользовательских акцентов,
    // а если для арки отдельный цвет не задан — используем цвет её саги.
    const configuredRewardAccent = (category, value) => {
        const target = String(value || "").trim().toLocaleLowerCase('ru');
        if (!target) return "";
        const settings = (typeof accentSettings === "object" && accentSettings) ? accentSettings : {};
        const found = Object.entries(settings).find(([key]) => {
            const split = key.indexOf("::");
            return split >= 0 && key.slice(0, split) === category && key.slice(split + 2).trim().toLocaleLowerCase('ru') === target;
        });
        return found ? found[1] : "";
    };

    // История хранится в хронологическом порядке; показываем сначала последнюю награду,
    // а затем предыдущие — от самой свежей к самой старой. Каждая запись выводится один раз.
    const latest = history[history.length - 1];
    const orderedHistory = [latest, ...history.slice(0, -1).reverse()];
    const multiple = orderedHistory.length > 1;

    return `
        <div class="article-section character-rewards-section">
            <h2>${multiple ? "Награды" : "Награда"}</h2>
            <div class="character-reward-timeline">
                ${orderedHistory.map((item, index) => {
                    const isCurrent = index === 0;
                    const arc = item.arc && item.arc !== "Нет"
                        ? item.arc
                        : "Не указана";
                    const sagaName = item.saga && item.saga !== "Нет" ? item.saga : "";
                    const sagaColor = configuredRewardAccent('saga', sagaName) || (sagaName && typeof getSagaAccent === 'function' ? getSagaAccent(sagaName) : "");
                    const arcColor = configuredRewardAccent('arc', arc) || sagaColor;
                    const arcStyle = arcColor ? ` style="color:${escapeHTML(arcColor)}"` : "";
                    const sagaStyle = sagaColor ? ` style="color:${escapeHTML(sagaColor)}"` : "";
                    const saga = sagaName
                        ? `<div class="character-reward-saga"><span class="reward-meta-label">Сага:</span> <span class="reward-meta-value"${sagaStyle}>${escapeHTML(sagaName)}</span></div>`
                        : `<div class="character-reward-saga"><span class="reward-meta-label">Сага:</span> <span class="reward-meta-value">Не указана</span></div>`;
                    const rank = formatRewardRank(item);
                    const frozen=!!window.__wkRewardFrozen1571?.(item);

                    return `
                        <div class="character-reward-card ${isCurrent ? "is-current" : "is-history"}${frozen?' wk-reward-frozen1571':''}">
                            ${isCurrent ? `<div class="character-reward-icon" aria-hidden="true">💰</div>` : ""}
                            <div class="character-reward-info">
                                ${isCurrent ? `<div class="character-reward-label">${frozen?"Замороженная награда":"Последняя известная награда"}</div>` : frozen?`<div class="character-reward-label">Заморожена</div>`:""}
                                <div class="character-reward-arc"><span class="reward-meta-label">Арка:</span> <span class="reward-meta-value"${arcStyle}>${escapeHTML(arc)}</span></div>
                                ${saga}
                            </div>
                            <div class="character-reward-amount ${isCurrent ? "is-current" : ""}">
                                <div class="character-reward-value">${frozen?`<s class="wk-frozen-amount1571">${berrySymbolHTML()}${formatReward(item.reward)}</s>`:`${berrySymbolHTML()}${formatReward(item.reward)}`}</div>
                                ${rank}
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

function wikiAppearanceContextHTML(record){
    if(!record)return '';
    const ma=String(record.arc||'').trim(),ms=String(record.saga||'').trim(),aa=String(record.arc_anime||'').trim(),as=String(record.saga_anime||'').trim();
    const hasM=!!(ma||ms),hasA=!!(aa||as);
    const same=hasM&&hasA&&ma===aa&&ms===as;
    const render=(label,arc,saga)=>`<div class="article-info-value">${label?`<strong>${escapeHTML(label)}:</strong> `:''}${arc?`Арка — ${escapeHTML(arc)}`:''}${arc&&saga?' · ':''}${saga?`Сага — ${escapeHTML(saga)}`:''}</div>`;
    if(hasM&&hasA){if(same)return `<div class="article-section article-info-block"><h2>Сюжетная принадлежность</h2>${render('',ma||aa,ms||as)}</div>`;return `<div class="article-section article-info-block"><h2>Сюжетная принадлежность</h2>${render('Манга',ma,ms)}${render('Аниме',aa,as)}</div>`;}
    if(hasM)return `<div class="article-section article-info-block"><h2>Сюжетная принадлежность</h2>${render('',ma,ms)}</div>`;
    if(hasA)return `<div class="article-section article-info-block"><h2>Сюжетная принадлежность</h2>${render('',aa,as)}</div>`;
    return '';
}

/* ============================================================
   СТАТЬЯ ПЛОДА
   ============================================================ */

function openFruitArticle(id, source = "fruits") {

    const fruit =
        fruits.find(
            item => item.id === id
        );

    if (!fruit || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(fruit,"fruit") : fruit.__wikiSpoiler)) {
        return;
    }

    recordRecentVisit("fruit", fruit.id);
    setArticleViewMode(true);

    fruitArticleBackTarget =
        source === "characters"
            ? "characters"
            : source === "favorites" || source === "recent"
                ? "favorites"
                : "fruits";

    let html = `

        <h1>
            ${escapeHTML(fruit.name)}
        </h1>
        ${wikiFillerBadge(fruit)}

    `;

    /* ========================================================
       ФОТО
       ======================================================== */

    if (
        fruit.image &&
        fruit.image !== "Нет"
    ) {
        html += makeInlineArticleImage(
            fruit.image,
            fruit.name,
            "fruit-main-image"
        );
    }

    /* ========================================================
       ТИП + ПЕРВОЕ ПОЯВЛЕНИЕ
       ======================================================== */

    if (
        fruit.type &&
        fruit.type !== "Нет"
    ) {

        html += `

            <div class="article-section article-info-block">

                <h2>
                    Тип
                </h2>

                <div class="article-info-value">
                    ${fruitTypeBadge(fruit.type)}
                </div>

            </div>

        `;

    }

    if (
        (fruit.appearance && fruit.appearance !== "Нет") ||
        (fruit.episode && fruit.episode !== "Нет")
    ) {

        let appearanceParts = [];

        if (fruit.appearance && fruit.appearance !== "Нет") {
            appearanceParts.push(
                "Глава №" +
                escapeHTML(
                    formatChapterNumberJS(fruit.appearance)
                )
            );
        }

        if (fruit.episode && fruit.episode !== "Нет") {
            appearanceParts.push(
                "Эпизод №" +
                escapeHTML(
                    formatChapterNumberJS(fruit.episode)
                )
            );
        }

        html += `

            <div class="article-section article-info-block">

                <h2>
                    Первое использование
                </h2>

                <div class="article-info-value">
                    ${appearanceParts.join(" • ")}
                </div>

            </div>

        `;

    }

    html += wikiAppearanceContextHTML(fruit);

    /* ========================================================
       ОПИСАНИЕ
       ======================================================== */

    if (
        fruit.description &&
        fruit.description !== "Нет"
    ) {

        html += `

            <div class="description-section">

                <h2>
                    Описание
                </h2>

                <div class="article-text">${escapeHTML(
                    fruit.description.trim()
                )}</div>

            </div>

        `;

    }

    /* Владельцы плода теперь выводятся только в блоке «Связанные статьи». */

    document.getElementById("fruitArticleFavorite").innerHTML =
        favoriteButtonHTML("fruit", fruit.id);

    document.getElementById(
        "fruitArticleContent"
    ).innerHTML = html;

    document.getElementById(
        "fruitsList"
    ).style.display = "none";

    const fruitPagination = document.getElementById("fruitPagination");
    if (fruitPagination) {
        fruitPagination.style.display = "none";
    }

    document.getElementById(
        "fruitControlsRow"
    ).style.display =
        "none";

    document.querySelector(
        ".fruits-search-row"
    ).style.display =
        "none";

    const fruitFiltersPanel = document.getElementById("fruitsFiltersPanel");
    const fruitFiltersButton = document.getElementById("fruitsFiltersButton");
    if (fruitFiltersPanel) fruitFiltersPanel.hidden = true;
    if (fruitFiltersButton) fruitFiltersButton.setAttribute("aria-expanded", "false");

    const fruitBackButton = document.getElementById(
        "fruitArticleBackButton"
    );

    if (fruitBackButton) {
        fruitBackButton.textContent =
            fruitArticleBackTarget === "characters"
                ? "← Назад к персонажам"
                : fruitArticleBackTarget === "favorites"
                    ? "← Назад к избранному"
                    : "← Назад к плодам";
    }

    setArticleAccent(
        "fruitArticle",
        getFruitTypeAccent(fruit.type)
    );

    document.getElementById(
        "fruitArticle"
    ).style.display = "block";

    window.scrollTo(
        0,
        0
    );

}

function closeFruitArticle() {
    setArticleViewMode(false);

    document.getElementById(
        "fruitArticle"
    ).style.display = "none";

    document.getElementById(
        "fruitsList"
    ).style.display = "flex";

    const fruitPagination = document.getElementById("fruitPagination");
    if (fruitPagination) {
        fruitPagination.style.display = "flex";
    }

    document.getElementById(
        "fruitControlsRow"
    ).style.display =
        "flex";

    if (fruitArticleBackTarget === "characters") {
        switchTab("characters");
    } else if (fruitArticleBackTarget === "favorites") {
        switchTab("favorites");
    } else {
        switchTab("fruits");
    }

    window.scrollTo(
        0,
        0
    );

}

/* ============================================================
   ПОЛЕЗНЫЕ СТАТЬИ
   ============================================================ */

let usefulTypeFilter = "";

function renderUsefulTypeControls() {

    const controls =
        document.getElementById("usefulTypeControls");

    if (!controls) {
        return;
    }

    // Общий счётчик и числа типов не зависят от активного типа/поиска.
    const visibleArticles = wkPublicRows1560(usefulArticles,'useful');
    const typeCounts = {};

    visibleArticles.forEach(article => {
        getUsefulTypes(article.type).forEach(type => {
            typeCounts[type] = (typeCounts[type] || 0) + 1;
        });
    });

    const types = Object.keys(typeCounts).sort((a, b) => a.localeCompare(b, "ru", { sensitivity: "base" }));

    const mobileUsefulTotal = document.getElementById("mobileUsefulTotalCount");
    const mobileUsefulSelect = document.getElementById("mobileUsefulTypeFilter");
    if (mobileUsefulTotal) {
        if (mobileUsefulTotal.textContent !== `Всего статей: ${visibleArticles.length}`) mobileUsefulTotal.textContent = `Всего статей: ${visibleArticles.length}`;
    }
    if (mobileUsefulSelect) {
        wkRenderMarkup1120(mobileUsefulSelect, `<option value="">Все типы статей</option>` + types.map(type =>
            `<option value="${escapeAttribute(type)}">${escapeHTML(type)}: ${typeCounts[type]}</option>`
        ).join(""));
        mobileUsefulSelect.value = usefulTypeFilter || "";
    }

    controls.innerHTML = `
        <div class="fruits-options-row useful-options-row">
            <div class="stats useful-stats">
                <button
                    type="button"
                    class="stat stat-button useful-stat-button ${usefulTypeFilter === "" ? "active" : ""}"
                    style="--useful-accent: #8b806b"
                    onclick="setUsefulTypeFilter('')"
                    title="Показать все полезные статьи"
                >
                    Всего статей:&nbsp;<strong>${visibleArticles.length}</strong>
                </button>

                ${types.map(type => `
                    <button
                        type="button"
                        class="stat stat-button useful-stat-button ${usefulTypeClass(type)} ${usefulTypeFilter === type ? "active" : ""}" data-useful-type="${escapeAttribute(type)}"
                        style="--useful-accent: ${usefulTypeAccent(type)}"
                        onclick="setUsefulTypeFilter('${escapeAttribute(type)}')"
                        title="Показать только статьи этого типа"
                    >
                        ${wkTypeIcon(type)}${escapeHTML(type)}:&nbsp;<strong>${typeCounts[type]}</strong>
                    </button>
                `).join("")}
            </div>
        </div>
    `;
}

function setUsefulTypeFilter(type) {
    const nextType = String(type || "");
    usefulTypeFilter =
        usefulTypeFilter === nextType && nextType
            ? ""
            : nextType;
    usefulCurrentPage = 1;
    renderUsefulTypeControls();
    renderUsefulList();
    syncUrl();
}

function getFilteredUsefulArticles() {
    const query = (document.getElementById("usefulSearch")?.value || "").trim().toLowerCase();
    return wkPublicRows1560(usefulArticles,'useful').filter(article => {
        if (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(article,"useful") : article.__wikiSpoiler) return false;
        const matchesQuery = !query || wkMatch1119(article,'useful',[article.name, article.description, article.type],query);
        const matchesType = !usefulTypeFilter || usefulTypeHas(article.type, usefulTypeFilter);
        return matchesQuery && matchesType;
    });
}

function setUsefulPage(page) {
    const filtered = getFilteredUsefulArticles();
    const totalPages = Math.max(1, Math.ceil(filtered.length / getUsefulDisplayPageSize()));
    usefulCurrentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    renderUsefulList();
    window.scrollTo(0, 0);
    syncUrl();
}

function renderUsefulPagination(totalPages, totalItems) {
    if (window.__wkTabLazy && window.__wkTabLazy('useful', 'renderUsefulPagination', arguments)) return;
    const pagination = document.getElementById("usefulPagination");
    if (!pagination) return;
    if (totalPages <= 1) { wkRenderMarkup1120(pagination, ""); return; }
    const buttons = [];
    buttons.push(`<button type="button" class="pagination-button" ${usefulCurrentPage === 1 ? "disabled" : ""} onclick="setUsefulPage(${usefulCurrentPage - 1})" aria-label="Предыдущая страница">←</button>`);
    for (let page = 1; page <= totalPages; page++) {
        buttons.push(`<button type="button" class="pagination-button ${page === usefulCurrentPage ? "active" : ""}" onclick="setUsefulPage(${page})">${page}</button>`);
    }
    buttons.push(`<button type="button" class="pagination-button" ${usefulCurrentPage === totalPages ? "disabled" : ""} onclick="setUsefulPage(${usefulCurrentPage + 1})" aria-label="Следующая страница">→</button>`);
    buttons.push(`<span class="pagination-info">${ruCount(totalItems, "статья", "статьи", "статей")}</span>`);
    wkRenderMarkup1120(pagination, buttons.join(""));
}

// В режиме «Карточки» на ПК показываем ровно два ряда, как у персонажей.
let usefulGridLastPageSize = null;
function getUsefulDisplayPageSize() {
    const container = document.getElementById("usefulList");
    if (!container || !container.classList.contains("useful-display-grid")) return USEFUL_PER_PAGE;
    if (window.innerWidth <= 760) return 16;
    if (container.getBoundingClientRect().width > 0) {
        const columnsCSS = window.getComputedStyle(container).gridTemplateColumns || "";
        const columns = columnsCSS.trim().split(/\s+/).filter(Boolean).length;
        if (columns > 0 && !columnsCSS.includes("auto-fill") && !columnsCSS.includes("none")) return columns * 3;
    }
    const section = document.getElementById("usefulSection");
    const width = (section && section.getBoundingClientRect().width) || Math.min(window.innerWidth - 40, 1900);
    return Math.max(1, Math.floor((width + 14) / (170 + 14))) * 3;
}

function renderUsefulList() {
    if (window.__wkTabLazy && window.__wkTabLazy('useful', 'renderUsefulList', arguments)) return;

    const container =
        document.getElementById(
            "usefulList"
        );

    if (!container) {
        return;
    }

    renderUsefulTypeControls();

    if (!usefulArticles.length) {

        wkRenderMarkup1120(container, '<div class="no-results">Полезных статей пока нет.</div>');
        const pagination = document.getElementById("usefulPagination");
        if (pagination) wkRenderMarkup1120(pagination, "");

        return;

    }

    const filteredArticles = getFilteredUsefulArticles();

    if (!filteredArticles.length) {

        wkRenderMarkup1120(container, '<div class="no-results">Статьи не найдены.</div>');
        const pagination = document.getElementById("usefulPagination");
        if (pagination) wkRenderMarkup1120(pagination, "");
        return;

    }

    const usefulPageSize = getUsefulDisplayPageSize();
    if (container.classList.contains("useful-display-grid")) {
        usefulGridLastPageSize = usefulPageSize;
        if (typeof scheduleWikiGridRecheck === "function") scheduleWikiGridRecheck();
    }
    const totalPages = Math.max(1, Math.ceil(filteredArticles.length / usefulPageSize));
    if (usefulCurrentPage > totalPages) usefulCurrentPage = totalPages;
    const startIndex = (usefulCurrentPage - 1) * usefulPageSize;
    const pageItems = filteredArticles.slice(startIndex, startIndex + usefulPageSize);

    wkRenderMarkup1120(container, pageItems.map(
            article => {

                const safeId =
                    encodeURIComponent(
                        article.id
                    );

                return `

                    <div class="catalog-item-shell">
                        <div
                            class="character-item useful-item ${usefulTypeClass(article.type)}"
                            data-useful-id="${escapeAttribute(safeId)}"
                            onclick="openUsefulArticle(decodeURIComponent(this.dataset.usefulId), 'useful')"
                        >

                            <div class="character-name card-title">
                                ${escapeHTML(article.name)}
                            </div>

                            ${getPrimaryUsefulType(article.type) ? `
                                <div class="character-meta card-meta-right">
                                    ${usefulTypeBadge(article.type)}
                                </div>
                            ` : ""}

                        </div>
                        ${favoriteSideHTML("useful", article.id)}
                    </div>

                `;

            }
        ).join(""));

    renderUsefulPagination(totalPages, filteredArticles.length);
}

let usefulArticleBackTarget =
    "useful";

function openUsefulArticle(
    id,
    source = "useful"
) {

    const article =
        usefulArticleMap[id];

    if (!article || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(article,"useful") : article.__wikiSpoiler)) {
        return;
    }

    recordRecentVisit("useful", article.id);
    setArticleViewMode(true);

    usefulArticleBackTarget =
        source === "fruits"
            ? "fruits"
            : source === "favorites" || source === "recent"
                ? "favorites"
                : "useful";

    document.getElementById("usefulArticle").className =
        `article useful-article ${usefulTypeClass(article.type)}`;
    setArticleAccent(
        "usefulArticle",
        usefulTypeAccent(article.type)
    );

    let html = `

        <h1>
            ${escapeHTML(article.name)}
        </h1>

        ${getUsefulTypes(article.type).length ? `
            <div class="article-useful-type">
                ${usefulTypeBadges(article.type)}
            </div>
        ` : ""}

    `;

    if (
        article.image &&
        article.image !== "Нет"
    ) {
        html += makeInlineArticleImage(
            article.image,
            article.name,
            "useful-article-image"
        );
    }

    html += wikiAppearanceContextHTML(article);

    if (
        article.description &&
        article.description !== "Нет"
    ) {

        html += `

            <div class="description-section">

                <h2>
                    Описание
                </h2>

                <div class="article-text">${escapeHTML(
                    article.description.trim()
                )}</div>

            </div>

        `;

    }

    document.getElementById("usefulArticleFavorite").innerHTML =
        favoriteButtonHTML("useful", article.id);

    document.getElementById(
        "usefulArticleContent"
    ).innerHTML = html;

    document.getElementById(
        "usefulList"
    ).style.display =
        "none";

    document.querySelector(
        ".useful-search-row"
    ).style.display =
        "none";

    const usefulFiltersPanel = document.getElementById("usefulFiltersPanel");
    const usefulFiltersButton = document.getElementById("usefulFiltersButton");
    if (usefulFiltersPanel) usefulFiltersPanel.hidden = true;
    if (usefulFiltersButton) usefulFiltersButton.setAttribute("aria-expanded", "false");

    document.getElementById(
        "usefulTypeControls"
    ).style.display =
        "none";

    document.getElementById(
        "usefulArticle"
    ).style.display =
        "block";

    const backButton =
        document.getElementById(
            "usefulArticleBackButton"
        );

    if (backButton) {

        backButton.textContent =
            usefulArticleBackTarget === "fruits"
                ? "← Назад к плодам"
                : usefulArticleBackTarget === "favorites"
                    ? "← Назад к избранному"
                    : "← Назад к полезному";

    }

    window.scrollTo(
        0,
        0
    );

}

function closeUsefulArticle() {
    setArticleViewMode(false);

    const target =
        usefulArticleBackTarget;

    document.getElementById(
        "usefulArticle"
    ).style.display =
        "none";

    document.getElementById(
        "usefulArticle"
    ).className = "article";

    document.getElementById(
        "usefulList"
    ).style.display =
        "flex";

    const usefulSearchRow =
        document.querySelector(".useful-search-row");

    if (usefulSearchRow) {
        usefulSearchRow.style.display = "";
    }

    const usefulTypeControls =
        document.getElementById("usefulTypeControls");

    if (usefulTypeControls) {
        usefulTypeControls.style.display = "";
    }

    renderUsefulTypeControls();

    if (target === "fruits") {

        switchTab("fruits");

    } else if (target === "favorites") {

        switchTab("favorites");

    } else {

        switchTab("useful");

    }

    window.scrollTo(
        0,
        0
    );

}

function renderFruitUsefulButton() {

    const container =
        document.getElementById(
            "fruitUsefulButton"
        );

    if (!container) {
        return;
    }

    const article =
        usefulArticleMap["fruits"];

    if (!article) {

        container.innerHTML = "";

        return;

    }

    container.innerHTML = `

        <button
            class="fruit-useful-button"
            onclick="openUsefulArticle('fruits', 'fruits')"
        >
            📚 О типах плодов
        </button>

    `;

}

function formatChapterNumberJS(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "";
    }

    const number = Number(value);

    if (!Number.isNaN(number)) {
        return String(Math.trunc(number)).padStart(3, "0");
    }

    return String(value);

}

function openCharacterFromFruits(id) {
    window.__wikiInternalNavigation = true;

    try {

    switchTab("characters");
    openCharacterArticle(id, "fruits");
    } finally {
        window.__wikiInternalNavigation = false;
    }
}

/* ============================================================
   СЮЖЕТ: СПИСОК АРОК
   ============================================================ */

function getStorySagaClass(saga) {

    const classes = {
        "Ист-Блю": "saga-east-blue",
        "Алабаста": "saga-alabasta",
        "Небесный Остров": "saga-skypiea",
        "Water 7": "saga-water7",
        "Триллер Барк": "saga-thriller-bark",
        "Великая Война": "saga-great-war",
        "Остров Рыболюдей": "saga-fishman-island",
        "Дресс Роза": "saga-dressrosa",
        "Пирожный Остров": "saga-whole-cake",
        "Страна Вано": "saga-wano",
        "Финальная": "saga-final",
        "Обложки": "saga-covers",
        "Полнометражные фильмы": "saga-movies"
    };

    return classes[saga] || "saga-default";
}

function parseStoryRangeSegments(value) {
    // Поддерживает диапазоны и отдельные номера: "10-15,18".
    // Старый суффикс вида "(7 глав)" игнорируется при миграции старых данных.
    const source = String(value ?? '').split('(')[0];
    const matches = [...source.matchAll(/(\d+)\s*(?:[-–—]\s*(\d+))?/g)];
    const ranges = matches.map(match => {
        const a = Number(match[1]);
        const b = match[2] === undefined ? a : Number(match[2]);
        return { start: Math.min(a, b), end: Math.max(a, b) };
    }).filter(range => range.start > 0 && Number.isFinite(range.end));
    ranges.sort((a, b) => a.start - b.start || a.end - b.end);
    const merged = [];
    for (const range of ranges) {
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end + 1) last.end = Math.max(last.end, range.end);
        else merged.push({ ...range });
    }
    return merged;
}

function storyRangeCount(value) {
    return parseStoryRangeSegments(value).reduce((sum, range) => sum + range.end - range.start + 1, 0);
}

function cleanStoryRangeInput(value) {
    const source = String(value ?? '').split('(')[0].trim();
    return source
        .replace(/\s*[-–—]\s*/g, '-')
        .replace(/\s*[,;]\s*/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();
}

function storyRussianCount(n, kind) {
    const mod10 = n % 10, mod100 = n % 100;
    const form = mod10 === 1 && mod100 !== 11 ? 0 : mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14) ? 1 : 2;
    const words = kind === 'episode' ? ['эпизод', 'эпизода', 'эпизодов'] : ['глава', 'главы', 'глав'];
    return `${n} ${words[form]}`;
}

function formatStoryRangeWithCount(value, kind) {
    const range = cleanStoryRangeInput(value);
    if (!range || range === 'Нет') return '';
    const count = storyRangeCount(range);
    return count ? `${range} (${storyRussianCount(count, kind)})` : range;
}

function storyOngoingProgressValue(kind) {
    try {
        const live = window.__wikiSpoilerProgress;
        if (live) return Math.max(0, Number(live[kind === 'chapter' ? 'chapter' : 'episode']) || 0);
        const saved = JSON.parse(localStorage.getItem('onePieceWikiSpoilerProgressV1') || '{}');
        return Math.max(0, Number(saved[kind === 'chapter' ? 'chapter' : 'episode']) || 0);
    } catch (e) { return 0; }
}

function storyArcIsOngoing(arc) {
    return !!(arc && (arc.ongoing === true || arc.ongoing === 1 || arc.ongoing === 'true'));
}

function storyArcEffectiveCount(arc, kind) {
    // Для продолжающейся арки считаем только явно внесённые уже вышедшие главы/эпизоды.
    // Статус ongoing отвечает за плашку, а не заменяет диапазон текущим прогрессом пользователя.
    const field = kind === 'chapter' ? 'chapters' : 'episodes';
    const raw = cleanStoryRangeInput(arc?.[field] || '');
    if (!raw || raw === 'Нет') return 0;
    return storyRangeCount(raw);
}

function formatStoryArcRangeWithCount(arc, kind) {
    const field = kind === 'chapter' ? 'chapters' : 'episodes';
    const raw = cleanStoryRangeInput(arc?.[field] || '');
    if (!raw || raw === 'Нет') return '';
    // Диапазоны показывают вышедшие материалы; ongoing отображается отдельной плашкой только в статье.
    return formatStoryRangeWithCount(raw, kind);
}

function storyArcCountMetaHTML(arc) {
    let meta = '';
    const chapterCount = storyArcEffectiveCount(arc, 'chapter');
    const episodeCount = storyArcEffectiveCount(arc, 'episode');
    if (chapterCount) meta += `<span class="story-count-badge">${escapeHTML(storyRussianCount(chapterCount, 'chapter'))}</span>`;
    if (chapterCount && episodeCount) meta += `<span class="story-count-separator">•</span>`;
    if (episodeCount) meta += `<span class="story-count-badge">${escapeHTML(storyRussianCount(episodeCount, 'episode'))}</span>`;
    return meta;
}

function storySagaCountMetaHTML(count, sagaName = "") {
    const n = Number(count) || 0;
    const isMovieSaga = String(sagaName || "").replace(/\s+/g, " ").trim().toLocaleLowerCase("ru") === "полнометражные фильмы";
    const word = isMovieSaga
        ? (n % 10 === 1 && n % 100 !== 11
            ? "фильм"
            : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
                ? "фильма"
                : "фильмов"))
        : ruPlural(n, "арка", "арки", "арок");

    return `
        <span class="story-count-badge story-saga-count-badge">
            ${escapeHTML(n)} ${word}
        </span>
    `;
}

function renderStorySagas(list) {
    if (window.__wkTabLazy && window.__wkTabLazy('story', 'renderStorySagas', arguments)) return;

    list = (Array.isArray(list) ? list : []).filter(arc => !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc,"story") : arc.__wikiSpoiler));

    const container =
        document.getElementById("storyList");

    const grouped = {};

    list.forEach(arc => {
        const saga = arc.saga && arc.saga !== "Нет"
            ? arc.saga
            : "Без саги";

        if (!grouped[saga]) {
            grouped[saga] = [];
        }

        grouped[saga].push(arc);
    });

    const sagas = Object.keys(grouped);

    if (!sagas.length) {
        container.innerHTML =
            '<div class="no-results">Саги не найдены.</div>';
        return;
    }

    container.innerHTML = sagas.map(saga => {
        const sagaClass = getStorySagaClass(saga);
        const count = grouped[saga].length;

        return `
            <div
                class="character-item story-saga-item story-saga-folder ${sagaClass}"
                data-story-saga="${escapeAttribute(saga)}"
                onclick="openStorySaga('${escapeAttribute(saga)}')"
            >
                <div class="character-name card-title">
                    ${escapeHTML(saga)}
                </div>
                <div class="character-meta card-meta-right">
                    ${storySagaCountMetaHTML(count, saga)}
                </div>
            </div>
        `;
    }).join("");
}







function renderStoryList(list) {
    if (window.__wkTabLazy && window.__wkTabLazy('story', 'renderStoryList', arguments)) return;

    list = (Array.isArray(list) ? list : []).filter(arc => !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc,"story") : arc.__wikiSpoiler));

    const container =
        document.getElementById(
            "storyList"
        );

    if (storyDisplayMode === "sagas") {
        renderStorySagas(list);
        return;
    }

    if (!list.length) {

        wkRenderMarkup1120(container, `

            <div class="no-results">

                Сюжетные арки не найдены.

            </div>

        `);

        return;

    }

    wkRenderMarkup1120(container, list.map(
            arc => {

                const meta = storyArcCountMetaHTML(arc);

                const sagaClass = getStorySagaClass(arc.saga);

                return `

                    <div class="catalog-item-shell">
                        <div
                            class="character-item story-saga-item ${sagaClass}"
                            data-story-saga="${escapeAttribute(arc.saga || 'Без саги')}"
                            data-story-arc-id="${escapeAttribute(arc.id)}"
                            onclick="openStoryArticle(
                                '${escapeAttribute(
                                    arc.id
                                )}'
                            )"
                        >

                            <div class="character-name card-title">

                            Арка:
                            ${escapeHTML(
                                arc.name
                            )}

                        </div>

                            ${
                                meta
                                ?
                                `

                                    <div
                                        class="character-meta card-meta-right"
                                    >

                                        ${meta}

                                    </div>

                                `
                                :
                                ""
                            }

                        </div>
                        ${favoriteSideHTML("story", arc.id)}
                    </div>

                `;

            }
        ).join(""));

}

/* ============================================================
   ПОИСК АРОК
   ============================================================ */

function applyStorySearch() {
    if (window.__wkCatalogLazy1276?.("story", "applyStorySearch")) return;

    const query =
        document.getElementById(
            "storySearch"
        ).value
        .trim()
        .toLowerCase();

    const selectedSaga = "";

    const filtered =
        storyArcs.filter(
            arc => {

                if (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc,"story") : arc.__wikiSpoiler) return false;

                if (
                    selectedSaga &&
                    arc.saga !== selectedSaga
                ) {
                    return false;
                }

                if (!query) {
                    return true;
                }

                return (

                    arc.name
                        .toLowerCase()
                        .includes(query)

                    ||

                    (
                        arc.saga &&
                        arc.saga
                            .toLowerCase()
                            .includes(query)
                    )

                    ||

                    (
                        arc.chapters &&
                        arc.chapters
                            .toLowerCase()
                            .includes(query)
                    )

                    ||

                    (
                        arc.episodes &&
                        arc.episodes
                            .toLowerCase()
                            .includes(query)
                    )

                    ||

                    (
                        arc.description &&
                        arc.description
                            .toLowerCase()
                            .includes(query)
                    )

                    ||

                    (
                        arc.key &&
                        arc.key
                            .toLowerCase()
                            .includes(query)
                    )

                );

            }
        );

    renderStoryList(
        filtered
    );

}

/* ============================================================
   СТАТЬЯ СЮЖЕТНОЙ АРКИ
   ============================================================ */

let storyArticleBackTarget = "story";
let storyDisplayMode = "sagas";

function storyArcProgressMarkup(arc) {
    if (!arc || arc.movie) return "";

    const tracks = [
        { kind: "chapter", field: "chapters", label: "Манга", noun: "Главы", icon: "📖", color: "#72b9e4", className: "manga" },
        { kind: "episode", field: "episodes", label: "Аниме", noun: "Эпизоды", icon: "📺", color: "#f1b85b", className: "anime" }
    ];

    const cards = [];
    tracks.forEach(track => {
        const rangeText = cleanStoryRangeInput(arc[track.field] || "");
        if (!rangeText || rangeText === "Нет") return;
        const ranges = parseStoryRangeSegments(rangeText);
        const total = ranges.reduce((sum, range) => sum + range.end - range.start + 1, 0);
        if (!total) return;

        const currentPoint = Math.max(0, Number(storyOngoingProgressValue(track.kind)) || 0);
        const skippedArc = !!(window.__wikiIsArcSkipped && window.__wikiIsArcSkipped(arc.id, track.kind));
        const completed = skippedArc ? 0 : Math.min(total, ranges.reduce((sum, range) => {
            return sum + Math.max(0, Math.min(range.end, currentPoint) - range.start + 1);
        }, 0));
        const percent = Math.max(0, Math.min(100, Math.round(completed / total * 100)));

        cards.push(`
            <div class="arc-reading-track ${track.className}" style="--arc-reading-color:${track.color}">
                <div class="arc-reading-track-head">
                    <span>${track.icon} ${track.label}</span>
                    <strong>${skippedArc ? (track.kind === "chapter" ? "⊘ не читал(а)" : "⊘ не смотрел(а)") : percent + "%"}</strong>
                </div>
                <div class="arc-reading-track-bar" role="progressbar" aria-label="${track.label}: ${percent}%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
                    <span style="width:${percent}%"></span>
                </div>
                <div class="arc-reading-track-count">${track.noun}: ${completed.toLocaleString("ru-RU")} из ${total.toLocaleString("ru-RU")}</div>
            </div>
        `);
    });

    if (!cards.length) return "";
    return `
        <section class="arc-reading-progress" aria-label="Мой прогресс по арке">
            <div class="arc-reading-progress-heading">Мой прогресс</div>
            <div class="arc-reading-progress-grid">${cards.join("")}</div>
        </section>
    `;
}

function storyKindLabel(arc) {
    const saga = String((arc && arc.saga) || '').trim().replace(/ё/g, 'е').toLowerCase();
    const mv = arc && (arc.movie === true || String(arc.movie).toLowerCase() === 'true' || saga === 'полнометражные фильмы');
    return mv ? 'Фильм' : saga === 'обложки' ? 'Обложка' : 'Арка';
}

function openStoryArticle(id, source = "story") {

    storyArticleBackTarget =
        source === "favorites" || source === "recent"
            ? "favorites"
            : "story";

    const arc =
        storyArcs.find(
            item =>
                item.id === id
        );

    if (!arc || (window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc,"story") : arc.__wikiSpoiler)) {

        return;

    }

    recordRecentVisit("story", arc.id);
    setArticleViewMode(true);

    let html = `

        <h1>

            ${storyKindLabel(arc)}:
            ${escapeHTML(
                arc.name
            )}

        </h1>
        ${wikiFillerBadge(arc)}

    `;

    if (storyArcIsOngoing(arc)) {
        html += `
            <div class="arc-ongoing-status">
                <span class="arc-ongoing-status-badge">● Арка продолжается</span>
            </div>
        `;
    }

    let meta = "";

    if (
        arc.chapters &&
        arc.chapters !== "Нет"
    ) {

        meta += `

            Главы:
            ${escapeHTML(formatStoryArcRangeWithCount(arc, 'chapter'))}

        `;

    }

    if (
        arc.episodes &&
        arc.episodes !== "Нет"
    ) {

        if (meta) meta += " • ";

        meta += `

            Эпизоды:
            ${escapeHTML(formatStoryArcRangeWithCount(arc, 'episode'))}

        `;

    }

    if (
        arc.saga &&
        arc.saga !== "Нет"
    ) {

        if (meta) {

            meta += " • ";

        }

        meta += `

            Сага:
            ${escapeHTML(
                arc.saga
            )}

        `;

    }

    if (meta) {

        html += `

            <div class="arc-meta">

                ${meta}

            </div>

        `;

    }

    const arcProgressMarkup = storyArcProgressMarkup(arc);
    if (arcProgressMarkup) html += arcProgressMarkup;

    /* ========================================================
       ФОТО АРКИ (то же, что на обложке в каталоге)
       ======================================================== */

    if (
        arc.image &&
        arc.image !== "Нет"
    ) {
        html += makeInlineArticleImage(
            arc.image,
            arc.name,
            "story-arc-image"
        );
    }

    if (
        arc.description &&
        arc.description !== "Нет"
    ) {

        html += `

            <div class="description-section">

                <h2>
                    Описание
                </h2>

                <div class="article-text">${escapeHTML(
                    arc.description.trim()
                )}</div>

            </div>

        `;

    }

    if (
        arc.key &&
        arc.key !== "Нет"
    ) {

        html += `

            <div class="article-section">

                <h2>
                    Ключевые события
                </h2>

                <div class="arc-key">${escapeHTML(
                    arc.key.trim()
                )}</div>

            </div>

        `;

    }

    if (arc.characters && arc.characters.length) {
        const storyCharacterNames = [];
        arc.characters.forEach(characterId => {
            const character = characterMap[characterId];
            if (character) {
                // Ссылка хранится в сюжете заранее, но имя не показывается до раскрытия персонажа.
                if (isPublicLinkedRecordVisible(character, 'character')) storyCharacterNames.push(escapeHTML(character.name));
            } else {
                // Не раскрываем ID: он может соответствовать ещё не опубликованному персонажу.
            }
        });
        if (storyCharacterNames.length) {
            html += `
                <div class="article-section">
                    <h2>Персонажи</h2>
                    <div class="arc-characters-text">${storyCharacterNames.join(", ")}</div>
                </div>
            `;
        }
    }

    const storyFavoriteContainer = document.getElementById(
        "storyArticleFavorite"
    );

    if (storyFavoriteContainer) {
        storyFavoriteContainer.innerHTML = favoriteButtonHTML(
            "story",
            arc.id
        );
    }

    document.getElementById(
        "storyArticleContent"
    ).innerHTML = html;

    document.getElementById(
        "storyList"
    ).style.display = "none";

    const storySearchRow = document.querySelector(
        "#storySection > .section-search-row"
    );

    if (storySearchRow) {
        storySearchRow.style.display = "none";
    }

    const storyFiltersPanel = document.getElementById("storyFiltersPanel");
    const storyFiltersButton = document.getElementById("storyFiltersButton");

    if (storyFiltersPanel) storyFiltersPanel.hidden = true;
    if (storyFiltersButton) storyFiltersButton.setAttribute("aria-expanded", "false");

    const storyBackButton = document.querySelector(
        "#storyArticle .back-button"
    );

    if (storyBackButton) {
        storyBackButton.textContent =
            storyArticleBackTarget === "favorites"
                ? "← Назад к избранному"
                : "← Назад к сюжету";
    }

    setArticleAccent(
        "storyArticle",
        getSagaAccent(arc.saga)
    );

    document.getElementById(
        "storyArticle"
    ).style.display = "block";

    window.scrollTo(
        0,
        0
    );

}

/* ============================================================
   ПЕРЕХОД ИЗ СЮЖЕТА В ПЕРСОНАЖА
   ============================================================ */

function openCharacterFromStory(id) {
    window.__wikiInternalNavigation = true;

    try {

    switchTab(
        "characters"
    );

    openCharacterArticle(
        id,
        "story"
    );
    } finally {
        window.__wikiInternalNavigation = false;
    }
}

/* ============================================================
   ПЕРЕХОД ИЗ НАГРАД В ПЕРСОНАЖА
   ============================================================ */

function openCharacterFromRewards(id) {
    window.__wikiInternalNavigation = true;

    try {

    if (!id || !characterMap[id]) {

        return;

    }

    switchTab(
        "characters"
    );

    openCharacterArticle(
        id,
        "rewards"
    );
    } finally {
        window.__wikiInternalNavigation = false;
    }
}

/* ============================================================
   НАЗАД К СЮЖЕТУ
   ============================================================ */

function closeStoryArticle() {
    setArticleViewMode(false);

    document.getElementById(
        "storyArticle"
    ).style.display = "none";

    document.getElementById(
        "storyList"
    ).style.display = "flex";

    document.getElementById(
        "storySearch"
    ).parentElement.style.display =
        "block";

    if (storyArticleBackTarget === "favorites") {
        switchTab("favorites");
    }

    window.scrollTo(
        0,
        0
    );

}

/* ============================================================
   ОЧИСТКА ПОЛЕЙ ПОИСКА
   ============================================================ */

function updateSearchClearButton(inputId, buttonId) {

    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);

    if (!input || !button) {
        return;
    }

    button.style.display = input.value ? "flex" : "none";
}

function clearSearchField(inputId, button) {

    const input = document.getElementById(inputId);

    if (!input) {
        return;
    }

    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
    button.style.display = "none";
}

/* ============================================================
   ГЛОБАЛЬНАЯ СТАТИСТИКА WIKI
   ============================================================ */

function renderWikiStats() {
    const container = document.getElementById("wikiStatsStrip");
    if (!container) return;

    const items = [
        ["👤", "Персонажей", wkPublicRows1560(characters,'character').length],
        ["📖", "Арок", wkPublicRows1560(storyArcs,'story').length],
        ["💰", "Наград", wkPublicRows1560(rewards,'reward').length],
        ["🍎", "Плодов", wkPublicRows1560(fruits,'fruit').length],
        ["💡", "Статей", wkPublicRows1560(usefulArticles,'useful').length]
    ];

    const statsHTML = items.map(([icon, label, value]) => `
        <span class="wiki-stat">
            <span>${icon}</span>
            <span>${label}:&nbsp;<strong>${Number(value).toLocaleString("ru-RU").replace(/ /g, " ")}</strong></span>
        </span>
    `).join("");
    wkRenderMarkup1120(container, statsHTML);
}

/* ============================================================
   СВАЙП МЕЖДУ ГЛАВНЫМИ ВКЛАДКАМИ НА ТЕЛЕФОНЕ
   ============================================================ */

/* v1207: navigation gestures belong only to the current visible catalog. */
function wikiMobileSwipe1207(options) {
    let start = null;
    const reset = () => { start = null; };
    const point = (touches, id) => Array.from(touches || []).find(t => t.identifier === id);
    return {
        reset,
        begin(event) {
            reset();
            if (!options.allowed(event.target) || !event.touches || event.touches.length !== 1) return;
            const t = event.touches[0], width = options.width(), tab = options.tab();
            // Reserve the screen edges for browser/system back and forward gestures.
            if (!tab || t.clientX < 24 || t.clientX > width - 24) return;
            start = { id: t.identifier, x: t.clientX, y: t.clientY, tab, target: event.target, at: options.now() };
        },
        move(event) {
            if (!start) return;
            const t = point(event.touches, start.id);
            if (!t || event.touches.length !== 1 || !options.allowed(start.target) || options.tab() !== start.tab) { reset(); return; }
            const dx = Math.abs(t.clientX - start.x), dy = Math.abs(t.clientY - start.y);
            // Once the user begins scrolling vertically, don't reinterpret the gesture.
            if (dy >= 18 && dy > dx) reset();
        },
        end(event) {
            const s = start; reset();
            if (!s || !event.changedTouches || event.changedTouches.length !== 1 || (event.touches && event.touches.length)) return 0;
            const t = point(event.changedTouches, s.id);
            if (!t || options.tab() !== s.tab || !options.allowed(s.target) || options.now() - s.at > 1000) return 0;
            const dx = t.clientX - s.x, dy = t.clientY - s.y;
            if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.35) return 0;
            return dx < 0 ? 1 : -1;
        }
    };
}
(function setupMobileTabSwipe() {
    const container = document.querySelector('.container');
    if (!container || container.__wkSwipe1207) return;
    container.__wkSwipe1207 = true;
    const tabs = ['favorites', 'characters', 'fruits', 'rewards', 'story', 'useful'];
    const tab = () => {
        const section = document.querySelector('.section.active');
        const name = section ? section.id.replace(/Section$/, '') : '';
        return tabs.includes(name) ? name : '';
    };
    const blocked = 'input,textarea,select,button,a,[contenteditable]:not([contenteditable="false"]),[role="slider"],[role="dialog"],.image-viewer,.global-search-modal,.wk-wrp,.wk-al-page,.wk-pk,.wk-dk-stage,.wk-dk-row,.wk-wrp-hint,.wk-tx-pw,#wkCabinPaneDeck,.ios-cab-menu';
    const allowed = target => {
        if (document.hidden || document.body.classList.contains('wk-game-mobile1248') || !window.matchMedia('(max-width: 760px)').matches || document.body.classList.contains('article-view-open') || document.body.classList.contains('wiki-editor-open')) return false;
        if (document.querySelector('#globalSearchModal.active,#imageViewer.active,#wikiEditorOverlay.open')) return false;
        if ([...document.querySelectorAll('.wk-wrp.pull,.wk-dk-stage.sealed,[aria-modal="true"]')].some(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')) return false;
        if (!target || !target.closest || target.closest(blocked) || !container.contains(target)) return false;
        // Let horizontal carousels, tables and overflow regions handle their own gestures.
        for (let el = target; el && el !== container; el = el.parentElement) {
            if (el.scrollWidth > el.clientWidth + 2 && /^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowX)) return false;
        }
        return true;
    };
    const gesture = wikiMobileSwipe1207({ allowed, tab, width: () => window.innerWidth, now: () => performance.now() });
    const passive = { passive: true };
    container.addEventListener('touchstart', gesture.begin, passive);
    container.addEventListener('touchmove', gesture.move, passive);
    container.addEventListener('touchcancel', gesture.reset, passive);
    container.addEventListener('touchend', event => {
        const dir = gesture.end(event), index = tabs.indexOf(tab());
        if (!dir || index < 0) return;
        const next = tabs[(index + dir + tabs.length) % tabs.length];
        switchTab(next);
        document.getElementById('tab' + next.charAt(0).toUpperCase() + next.slice(1))?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, passive);
    document.addEventListener('visibilitychange', gesture.reset);
    window.addEventListener('pagehide', gesture.reset);
    window.addEventListener('resize', gesture.reset, passive);
})();

/* Подсказка о свайпе не должна останавливать приложение, если storage недоступно. */
(function setupMobileSwipeHint() {
    const hint = document.querySelector(".mobile-swipe-hint");
    if (!hint || !window.matchMedia("(max-width: 650px)").matches) return;
    let storage = null;
    try { storage = window.sessionStorage; } catch (_) {}
    try { if (storage && storage.getItem("opWikiSwipeHintShown")) return; } catch (_) {}
    requestAnimationFrame(() => hint.classList.add("visible"));
    setTimeout(() => {
        hint.classList.remove("visible");
        try { storage?.setItem("opWikiSwipeHintShown", "1"); } catch (_) {}
    }, 3500);
})();

/* ============================================================
   СОБЫТИЯ
   ============================================================ */

function wikiDebounce(fn, ms) {
    let timer = 0;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), ms || 120);
    };
}

document.getElementById(
    "search"
).addEventListener(
    "input",
    wikiDebounce(applyCharacterSearch)
);

document.getElementById(
    "sort"
).addEventListener(
    "change",
    applyCharacterSearch
);

document.getElementById(
    "storySearch"
).addEventListener(
    "input",
    wikiDebounce(applyStorySearch)
);

/* ============================================================
   СТАТИСТИКА СЮЖЕТА
   ============================================================ */

function renderStoryStats() {
    if (window.__wkTabLazy && window.__wkTabLazy('story', 'renderStoryStats', arguments)) return;
    const container = document.getElementById("storyStats");

    if (!container) {
        return;
    }

    const sagaCount = new Set(
        storyArcs
            .map(arc => arc.saga)
            .filter(saga => saga && saga !== "Нет")
    ).size;

    const isFiller = arc => !!(arc && (Object.prototype.hasOwnProperty.call(arc,'filler') ? (arc.filler===true || arc.filler===1 || arc.filler==='true') : /\(филлер\)/i.test(String(arc.name||''))));
    const isMovie = arc => !!(arc && (arc.movie===true || arc.movie===1 || arc.movie==='true' || String(arc.saga||'').trim()==='Полнометражные фильмы'));
    const arcCount = storyArcs.filter(arc => !isMovie(arc)).length;
    const fillerCount = storyArcs.filter(arc => isFiller(arc) && !isMovie(arc)).length;
    const movieCount = storyArcs.filter(isMovie).length;

    const chapterCount = storyArcs.reduce(
        (sum, arc) => sum + (isFiller(arc)||isMovie(arc) ? 0 : (storyArcIsOngoing(arc) ? storyArcEffectiveCount(arc, 'chapter') : storyRangeCount(arc.chapters))),
        0
    );

    const episodeCount = storyArcs.reduce(
        (sum, arc) => sum + (isMovie(arc) ? 0 : (storyArcIsOngoing(arc) ? storyArcEffectiveCount(arc, 'episode') : storyRangeCount(arc.episodes))),
        0
    );

    container.innerHTML = `
        <div class="stat">
            Саг:&nbsp;<strong>${sagaCount}</strong>
        </div>
        <div class="stat">
            Арок в каталоге:&nbsp;<strong>${arcCount}</strong>
        </div>
        <div class="stat">
            Филлерных арок:&nbsp;<strong>${fillerCount}</strong>
        </div>
        <div class="stat">
            Фильмов:&nbsp;<strong>${movieCount}</strong>
        </div>
        <div class="stat">
            Глав манги:&nbsp;<strong>${chapterCount.toLocaleString("ru-RU").replace(/ /g, " ")}</strong>
        </div>
        <div class="stat">
            Эпизодов аниме:&nbsp;<strong>${episodeCount.toLocaleString("ru-RU").replace(/ /g, " ")}</strong>
        </div>
    `;
}

/* ============================================================
   ФИЛЬТР САГ В СЮЖЕТЕ
   ============================================================ */
document.getElementById("characterArcFilter")?.addEventListener("change", event => {
    characterArcFilter = event.target.value || "__all__";
    characterCurrentPage = 1;
    applyCharacterSearch(false);
    syncUrl();
});

document.getElementById("characterSagaFilter")?.addEventListener("change", event => {
    characterSagaFilter = event.target.value || "__all__";
    characterCurrentPage = 1;
    applyCharacterSearch(false);
    syncUrl();
});

document.getElementById("sort")?.addEventListener("change", () => {
    characterCurrentPage = 1;
    applyCharacterSearch(false);
    syncUrl();
});

document.getElementById(
    "rewardSearch"
).addEventListener(
    "input",
    wikiDebounce(() => applyRewardFilters(true))
);

document.getElementById(
    "rewardSort"
).addEventListener(
    "change",
    () => applyRewardFilters(true)
);

document.getElementById(
    "rewardArcFilter"
).addEventListener(
    "change",
    () => applyRewardFilters(true)
);

document.getElementById(
    "rewardSagaFilter"
).addEventListener(
    "change",
    () => applyRewardFilters(true)
);

document.getElementById(
    "rewardMinFilter"
).addEventListener(
    "input",
    wikiDebounce(() => applyRewardFilters(true))
);

document.getElementById(
    "rewardMaxFilter"
).addEventListener(
    "input",
    wikiDebounce(() => applyRewardFilters(true))
);

document.getElementById(
    "rewardMinFilter"
).addEventListener(
    "keydown",
    event => {
        if (event.key === "Enter") {
            event.target.blur();
        }
    }
);

document.getElementById(
    "rewardMaxFilter"
).addEventListener(
    "keydown",
    event => {
        if (event.key === "Enter") {
            event.target.blur();
        }
    }
);

document.getElementById(
    "kaToggle"
).addEventListener(
    "change",
    () => applyRewardFilters(true)
);

document.getElementById(
    "fruitSearch"
).addEventListener(
    "input",
    wikiDebounce(() => { fruitCurrentPage = 1; applyFruitFilter(); })
);

document.getElementById(
    "fruitTypeFilter"
).addEventListener(
    "change",
    () => {
        fruitCurrentPage = 1;
        renderFruitStats();
        applyFruitFilter();
    }
);

[
    ["search", "clearSearchButton"],
    ["storySearch", "clearStorySearchButton"],
    ["rewardSearch", "clearRewardSearchButton"],
    ["fruitSearch", "clearFruitSearchButton"],
    ["usefulSearch", "clearUsefulSearchButton"],
    ["globalSearchInput", "clearGlobalSearchButton"],
    ["cabinGlobalSearchInput", "clearCabinGlobalSearchButton"]
].forEach(([inputId, buttonId]) => {

    const input = document.getElementById(inputId);

    if (input) {
        const refreshClearButton = () => updateSearchClearButton(inputId, buttonId);
        input.addEventListener("input", refreshClearButton);
        input.addEventListener("change", refreshClearButton);
        input.addEventListener("search", refreshClearButton);

        refreshClearButton();
    }

});

/* ============================================================
   ГОРЯЧИЕ КЛАВИШИ
   ============================================================ */

document.getElementById("globalSearchInput").addEventListener(
    "input",
    wikiDebounce(event => renderGlobalSearchResults(event.target.value))
);

const cabinGlobalSearchInput = document.getElementById("cabinGlobalSearchInput");
if (cabinGlobalSearchInput) {
    cabinGlobalSearchInput.addEventListener(
        "input",
        wikiDebounce(event => renderGlobalSearchResults(event.target.value, "cabinGlobalSearchResults"))
    );
    renderGlobalSearchResults("", "cabinGlobalSearchResults");
}

document.addEventListener("keydown", event => {
    const tag = event.target && event.target.tagName
        ? event.target.tagName.toLowerCase()
        : "";

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {
        event.preventDefault();
        openGlobalSearch();
        return;
    }

    if (
        event.key === "/" &&
        tag !== "input" &&
        tag !== "textarea" &&
        tag !== "select"
    ) {
        event.preventDefault();

        const activeSection = document.querySelector(".section.active");
        const search = activeSection
            ? activeSection.querySelector(".search input")
            : document.getElementById("search");

        if (search) {
            search.focus();
        }
        return;
    }

    if (event.key === "Escape") {
        const modal = document.getElementById("globalSearchModal");
        if (modal && modal.classList.contains("active")) {
            closeGlobalSearch();
        }
    }
});

/* ============================================================
   ЗАПУСК
   ============================================================ */

renderWikiStats();

if (!window.__wkCatalogMobile1276?.()) {
    renderStats();
    renderCharacterList(characters);
    renderStoryList(storyArcs);
}
renderStoryStats();
fillRewardFilters();
if (!window.__wkCatalogMobile1276?.()) {
    applyRewardFilters();
    renderFruitStats();
    applyFruitFilter();
}

document.getElementById(
    "usefulSearch"
).addEventListener(
    "input",
    wikiDebounce(() => { usefulCurrentPage = 1; renderUsefulList(); })
);

if (!window.__wkCatalogMobile1276?.()) renderUsefulList();
renderFruitUsefulButton();
renderFavoritesList();
renderRecentVisits();

/* ============================================================
   WIKI 2.0 — STATE / URL / HISTORY / TRANSITIONS
   ============================================================ */
const WIKI_TABS=["favorites","characters","story","rewards","fruits","useful"];
let storySelectedSaga="";
let appArticleState=null;
let restoringFromHistory=false;
let themeName=localStorage.getItem("onePieceWikiTheme")||"mugiwara";
let imageZoom=1,imagePanX=0,imagePanY=0,imageDragStart=null;

const WIKI_SECTION_TITLES = {
    favorites: "Каюта",
    characters: "Персонажи",
    story: "Сюжет",
    rewards: "Награды",
    fruits: "Плоды",
    useful: "Полезное"
};

function getWikiArticleTitle(type, id) {
    if (!id) return "";
    if (type === "character") return characterMap[id]?.name || id;
    if (type === "story") {
        const x = storyArcs.find(v => v.id === id);
        return x ? `Арка: ${x.name}` : id;
    }
    if (type === "fruit") return fruitMap[id]?.name || id;
    if (type === "useful") return usefulArticleMap[id]?.name || id;
    return id;
}

// v1327: the visible Panorama scene owns the title and URL, not its inert backing tab.
const panoSceneLabels1327={home:'Главная',harbor:'Гавань',bases:'Базы'};
function panoScene1327(){const scene=window.__wkPanoScene1327;return Object.hasOwn(panoSceneLabels1327,scene)?scene:null;}
function updatePageTitle() {
    const pano=panoScene1327();
    if(pano){document.title=`Wiki — Панорама — ${panoSceneLabels1327[pano]}`;return;}
    const type = appArticleState?.type;
    const id = appArticleState?.id;

    if (type && id) {
        const articleTitle = getWikiArticleTitle(type, id);
        const sectionTitle = WIKI_SECTION_TITLES[
            type === "character" ? "characters" :
            type === "story" ? "story" :
            type === "fruit" ? "fruits" :
            type === "useful" ? "useful" : ""
        ];
        document.title = sectionTitle
            ? `Wiki — ${sectionTitle} — ${articleTitle}`
            : `Wiki — ${articleTitle}`;
        return;
    }

    const active = document.querySelector('.section.active');
    const tab = active?.id?.replace(/Section$/, '') || 'favorites';
    document.title = `Wiki — ${WIKI_SECTION_TITLES[tab] || 'Каюта'}`;
}

function wikiTransition(update,type="content"){
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return update();
    if(document.activeViewTransition) return update();
    if(!document.startViewTransition) return update();
    try{return document.startViewTransition({update,types:[type]});}catch(e){return document.startViewTransition(update);}
}
function urlParams(){
    /* v560: в ссылке только раздел, подраздел каюты, тема и статья; фильтры и поиск в адрес не пишем */
    const p=new URLSearchParams();
    const pano=panoScene1327();
    if(pano){p.set('pano',pano);if(themeName!=='default')p.set('theme',themeName);return window.__wkLinks1415?.merge(p)||p;}
    const s=document.querySelector('.section.active');
    p.set('tab',s?s.id.replace(/Section$/,''):'favorites');
    try{if(s&&s.id==='favoritesSection'){const ab=document.querySelector('#favoritesSection .cabin-subnav .active[data-cabin-tab],#favoritesSection .cabin-subnav .active[data-wk-cabin-tab]');const ck=ab&&(ab.dataset.cabinTab||ab.dataset.wkCabinTab);p.set('cab',window.__wkCabRoute1101 || (ck==='deck'&&window.__wkShipOn&&window.__wkShipOn()?'shipyard':ck)||(document.querySelector('#favoritesSection .cabin-subnav .wk-ov-tab')?'overview':'favorites'));}}catch(e){}
    if(themeName!=='default')p.set('theme',themeName);
    if(appArticleState){p.set('article',appArticleState.type);p.set('id',appArticleState.id);} return window.__wkLinks1415?.merge(p)||p;
}
function writeUrl(mode='replace'){
    const u=new URL(location.href), previous=u.searchParams.get('pano'), pano=panoScene1327(), params=urlParams();
    u.search=params.toString();u.hash='';
    const st={opWiki:true,params:Object.fromEntries(params.entries())};
    // v1336: retain the existing history guard when updating its current entry.
    if(history.state?.__wikiGuard1336||history.state?.__wikiMainEntry||history.state?.__wikiBaseEntry)st.__wikiGuard1336=true;
    const leavingPano=!pano&&mode!=='fallback'&&!restoringFromHistory&&Object.hasOwn(panoSceneLabels1327,previous);
    if(leavingPano)st.__wkPanoExit1327=true;
    // Native delayed writes while home is visible only update the scene entry.
    // First native write when leaving home creates a new history entry, not a replacement.
    const push=mode==='pano-push'||(!pano&&mode!=='fallback'&&(mode==='push'||leavingPano));
    if(push&&!pano&&history.state?.__wkPanoExit1327&&u.href===location.href)history.replaceState(st,'',u.href);
    else if(push&&u.href!==location.href&&(!window.__wkLinks1415?.current()||params.has('article')||new URL(location.href).searchParams.has('article')))history.pushState(st,'',u.href);else if(push&&u.href!==location.href)history.replaceState(st,'',u.href);
    else if(!push&&(!pano||u.href!==location.href||!history.state?.opWiki||history.state?.__wikiBaseEntry))history.replaceState(st,'',u.href);
    if(pano)updatePageTitle();
}
window.__wkPanoRouteWrite1327=function(scene,mode='replace'){
    window.__wkPanoScene1327=Object.hasOwn(panoSceneLabels1327,scene)?scene:null;
    writeUrl(mode);updatePageTitle();
};
function syncUrl(){if(!restoringFromHistory)writeUrl('replace');}
function updateMobileBottomNav(tab){const colors={favorites:'#d8b45a',characters:'#b47ae0',story:'#72b9e4',rewards:'#e0b34f',fruits:'#d5656e',useful:'#f1b85b'};document.querySelectorAll('[data-mobile-tab]').forEach(b=>{const a=b.dataset.mobileTab===tab;b.classList.toggle('active',a);if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');if(a)b.style.setProperty('--mobile-tab-accent',colors[tab]||'#d8b45a');});}

/* Recalculate desktop catalog pagination only after the selected tab is visible.
   Initial rendering happens while catalog sections are hidden, so CSS Grid reports
   no real column count until a layout frame has completed. */
function scheduleVisibleCatalogPaginationRefresh(tabName) {
    const refresh = () => {
        const activeSection = document.querySelector('.section.active');
        const activeTab = activeSection ? activeSection.id.replace(/Section$/, '') : '';
        if (!activeTab || (tabName && activeTab !== tabName)) return;
        if (document.body.classList.contains('article-view-open')) return;

        if (activeTab === 'characters' && characterDisplayMode === 'grid') {
            characterCurrentPage = Math.max(1, characterCurrentPage);
            applyCharacterSearch(false);
        } else if (activeTab === 'fruits' && fruitDisplayMode === 'grid') {
            applyFruitFilter();
        } else if (activeTab === 'rewards' && (rewardDisplayMode === 'grid' || rewardDisplayMode === 'posters')) {
            applyRewardFilters(false);
        }
    };

    // Two frames ensure active-section styles and the final responsive CSS grid
    // have been applied before getComputedStyle() counts the columns.
    requestAnimationFrame(() => requestAnimationFrame(refresh));
}

const __switchTabW2=switchTab;
switchTab=function(tabName, options){
    const run=()=>{
        /* Снятие режима статьи обязательно перед возвратом в каталог «Полезное».
           Иначе CSS-класс useful-article-open перебивает inline display:none
           и оставляет статью поверх списка даже после нажатия вкладки. */
        if (tabName === 'useful') {
            const usefulSection = document.getElementById('usefulSection');
            if (usefulSection) usefulSection.classList.remove('useful-article-open');
        }
        __switchTabW2(tabName);
        appArticleState=null;
        updateMobileBottomNav(tabName);
        updatePageTitle();
        scheduleVisibleCatalogPaginationRefresh(tabName);
    };

    // v1575: explicit article back is a catalog route, not browser history.
    if(options?.articleReturn1575){
        const type=appArticleState?.type;
        appArticleState=null;
        setArticleViewMode(false);
        if(type==='character')restoreCharacterCatalog();
        if(type==='useful'){const article=document.getElementById('usefulArticle');if(article)article.className='article';document.getElementById('usefulSection')?.classList.remove('useful-article-open');}
        window.__wkLinks1415?.articleReturn?.(tabName);
        const r=run();
        if(tabName==='fruits'){const pagination=document.getElementById('fruitPagination');if(pagination)pagination.style.display='flex';}
        if(tabName==='useful')renderUsefulTypeControls();
        writeUrl('replace');
        updatePageTitle();
        return r;
    }
    if(restoringFromHistory||window.__wikiInternalNavigation) {
        return run();
    }

    const t=wikiTransition(run,'tab');

    if(t?.finished) {
        t.finished.then(()=>{
            writeUrl('push');
            updatePageTitle();
        });
    } else {
        writeUrl('push');
        updatePageTitle();
    }

    return t;
};
function setArticleState(type,id){
    appArticleState={type,id};
    updatePageTitle();
}
function articleBack(target){
    if(!WIKI_TABS.includes(target))return;
    return switchTab(target,{articleReturn1575:true});
}

function setCrumb(id,items){const el=document.getElementById(id);if(!el)return;el.innerHTML=items.map((x,i)=>{const sep=i?' <span class="sep">›</span> ':'';return `${sep}${x.action?`<button type="button" onclick="${x.action}">${escapeHTML(x.label)}</button>`:`<span class="current">${escapeHTML(x.label)}</span>`}`;}).join('');}
function setArticleNav(id,type,current){const el=document.getElementById(id);if(!el)return;if(window.__wkRelatedNav&&window.__wkRelatedNav(el,type,current))return;let seq=[];
    if(type==='character')seq=sortCharacters(getFilteredCharacters()).map(x=>({id:x.id,label:x.name}));
    if(type==='story')seq=storyArcs.filter(x=>!storySelectedSaga||x.saga===storySelectedSaga).filter(x=>!document.getElementById('storySearch')?.value||(`${x.name} ${x.saga} ${x.chapters}`).toLowerCase().includes(document.getElementById('storySearch').value.trim().toLowerCase())).map(x=>({id:x.id,label:`Арка: ${x.name}`}));
    if(type==='fruit')seq=sortFruitsByAppearanceDesc(fruits.filter(x=>(document.getElementById('fruitTypeFilter')?.value||'__all__')==='__all__'||x.type===document.getElementById('fruitTypeFilter').value)).map(x=>({id:x.id,label:x.name}));
    if(type==='useful')seq=usefulArticles.filter(x=>!usefulTypeFilter||x.type===usefulTypeFilter).map(x=>({id:x.id,label:x.name}));
    const i=seq.findIndex(x=>x.id===current); const prev=seq[i-1],next=seq[i+1]; if(!prev&&!next){el.innerHTML='';return;}
    const currentItem = type==='character' ? characterMap[current] : type==='story' ? storyArcs.find(x=>x.id===current) : type==='fruit' ? fruitMap[current] : usefulArticleMap[current];
    const navAccent = type==='character' ? getCharacterStatusAccent(currentItem?.status) : type==='story' ? getSagaAccent(currentItem?.saga) : type==='fruit' ? getFruitTypeAccent(currentItem?.type) : usefulTypeAccent(currentItem?.type);
    el.style.setProperty('--glow-color', navAccent || '#d8b45a');
    el.innerHTML=`<div class="article-extra-title article-nav-title">↔ Навигация</div><div class="article-nav-buttons">${prev?`<button type="button" class="article-nav-prev" onclick="openArticleByType('${type}','${escapeAttribute(prev.id)}')"><small>← Предыдущая</small><span>${escapeHTML(prev.label)}</span></button>`:'<span></span>'}${next?`<button type="button" class="article-nav-next" onclick="openArticleByType('${type}','${escapeAttribute(next.id)}')"><small>Следующая →</small><span>${escapeHTML(next.label)}</span></button>`:'<span></span>'}</div>`;
}
function openArticleByType(type,id,fromType=""){
    const value = String(id || "");
    if(!wkPublicRecord1560(type,value)) return;
    const source = String(fromType || "");
    window.__wikiInternalNavigation = true;
    try {
        if(type === "character") {
            switchTab("characters");
            openCharacterArticle(value,
                source === "fruits" ? "fruits" :
                source === "story" ? "story" :
                source === "rewards" ? "rewards" :
                source === "favorites" || source === "recent" ? "favorites" :
                "characters"
            );
        } else if(type === "story") {
            switchTab("story");
            openStoryArticle(value,
                source === "favorites" || source === "recent" ? "favorites" : "story"
            );
        } else if(type === "fruit") {
            switchTab("fruits");
            openFruitArticle(value,
                source === "characters" ? "characters" :
                source === "favorites" || source === "recent" ? "favorites" :
                "fruits"
            );
        } else if(type === "useful") {
            switchTab("useful");
            openUsefulArticle(value,
                source === "fruits" ? "fruits" :
                source === "favorites" || source === "recent" ? "favorites" :
                "useful"
            );
        }
    } finally {
        window.__wikiInternalNavigation = false;
    }
}
function toggleRelatedList(containerId, button) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const extras = container.querySelectorAll(".related-card.related-extra");
    const expanded = button.dataset.expanded === "1";

    extras.forEach(card => {
        card.classList.toggle("is-hidden", expanded);
    });

    button.dataset.expanded = expanded ? "0" : "1";

    const hiddenCount = extras.length;

    button.textContent = expanded
        ? `Показать ещё (${hiddenCount})`
        : "Скрыть";
}

function getConnectedArticleCandidates(id, sourceId) {
    const value = String(id || "").trim();
    const result = [];

    if (!value || !wkRelatedOpen1559(sourceId,value)) return result;

    const add = (type, item, icon, label, meta = "") => {
        if (!item || item.__wikiDraft || !isPublicLinkedRecordVisible(item,type) || !wkRelatedOpen1559(sourceId,item.id)) return;
        result.push({
            type,
            id: item.id,
            icon,
            label,
            meta
        });
    };

    if (characterMap[value]) {
        add("character", characterMap[value], "👤", characterMap[value].name, characterMap[value].status);
        return result;
    }

    const story = storyArcs.find(x => x.id === value);
    if (story) {
        add("story", story, "📖", `Арка: ${story.name}`, story.saga);
        return result;
    }

    const fruit = fruitMap[value];
    if (fruit) {
        add("fruit", fruit, "🍎", fruit.name, fruit.type);
        return result;
    }

    const useful = usefulArticleMap[value];
    if (useful) {
        add("useful", useful, "💡", useful.name, useful.type);
        return result;
    }

    // Награды не имеют отдельной страницы. Если в Коннект указан ID награды,
    // открываем страницу соответствующего персонажа.
    const reward = rewards.find(x => x.id === value);
    if (reward && isPublicLinkedRecordVisible(reward, 'reward') && characterMap[reward.character_id]) {
        const character = characterMap[reward.character_id];
        if (isPublicLinkedRecordVisible(character, 'character')) add("character", character, "👤", character.name, character.status);
    }

    return result;
}

// v1559: check the edge before and after resolving an ID (including reward aliases).
function wkRelatedOpen1559(sourceId,targetId){
    return !sourceId || !window.__wkLinkOpen1555 || window.__wkLinkOpen1555(sourceId,targetId);
}
function resolveConnectedArticles(ids, sourceId) {
    const result = [];
    const seen = new Set();

    (ids || []).forEach(id => {
        getConnectedArticleCandidates(id,sourceId).forEach(item => {
            const key = `${item.type}:${item.id}`;
            if (!seen.has(key)) {
                seen.add(key);
                result.push(item);
            }
        });
    });

    return result;
}

function getAutomaticRelated(type, id) {
    const result = [];
    const add = (itemType, item, icon, label, meta = "") => {
        if (!item || item.__wikiDraft || !isPublicLinkedRecordVisible(item,itemType) || !wkRelatedOpen1559(id,item.id)) return;
        result.push({ type: itemType, id: item.id, icon, label, meta });
    };

    if (type === "character") {
        const character = characterMap[id];
        if (!character) return result;

        // Fruit article IDs are authoritative. Match old Excel names only when no
        // fruit article ID exists on the character record.
        const linkedFruitIds = [
            character.fruit_article_id || character.fruitArticleId || character.fruit_id || character.fruitId || character.fruit_article || "",
            character.fruit2_article_id || character.fruit2ArticleId || character.fruit2_id || character.fruit2Id || character.fruit2_article || ""
        ].map(v => String(v || "").trim()).filter(Boolean);
        const fruitNames = linkedFruitIds.length ? [] : [character.fruit, character.fruit2]
            .map(v => String(v || "").trim().toLowerCase())
            .filter(v => v && v !== "нет");

        fruits.forEach(fruit => {
            const fruitName = String(fruit.name || "").trim().toLowerCase();
            if ((linkedFruitIds.includes(String(fruit.id || ""))) || (fruitName && fruitNames.includes(fruitName))) {
                add("fruit", fruit, "🍎", fruit.name, fruit.type);
            }
        });

        storyArcs
            .filter(arc => arc.characters.includes(id))
            .forEach(arc => add("story", arc, "📖", `Арка: ${arc.name}`, arc.saga));

        // Коннект из База3 относится к странице персонажа, которому принадлежит награда.
        rewards
            .filter(reward => reward.character_id === id && isPublicLinkedRecordVisible(reward,'reward') && wkRelatedOpen1559(id,reward.id))
            .forEach(reward => {
                resolveConnectedArticles(wikiLinkIds1205(reward.connect),reward.id).filter(item=>wkRelatedOpen1559(id,item.id)).forEach(item => result.push(item));
            });
    }

    if (type === "fruit") {
        const fruit = fruitMap[id];
        if (!fruit) return result;

        getFruitOwnerIds(fruit.owner).forEach(ownerId => {
            const character = characterMap[ownerId];
            if (character) {
                add("character", character, "👤", character.name, character.status);
            }
        });

        const useful = usefulArticleMap.fruits;
        if (useful) {
            add("useful", useful, "💡", useful.name, useful.type);
        }
    }

    if (type === "story") {
        const story = storyArcs.find(v => v.id === id);
        if (!story) return result;

        story.characters.forEach(characterId => {
            const character = characterMap[characterId];
            if (character) {
                add("character", character, "👤", character.name, character.status);
            }
        });
    }

    if (type === "useful") {
        const useful = usefulArticleMap[id];
        if (!useful) return result;

        usefulArticles
            .filter(v => v.id !== id && v.type === useful.type && !v.__wikiDraft && isPublicLinkedRecordVisible(v,'useful') && wkRelatedOpen1559(id,v.id))
            .slice(0, 6)
            .forEach(v => add("useful", v, "💡", v.name, v.type));
    }

    return result;
}

function renderRelated(type, id) {
    const map = {
        character: "characterArticleRelated",
        story: "storyArticleRelated",
        fruit: "fruitArticleRelated",
        useful: "usefulArticleRelated"
    };

    const container = document.getElementById(map[type]);
    if (!container) return;

    let manualIds = [];
    const current =
        type === "character" ? characterMap[id] :
        type === "story" ? storyArcs.find(x => x.id === id) :
        type === "fruit" ? fruitMap[id] :
        type === "useful" ? usefulArticleMap[id] : null;

    if (current?.connect) {
        manualIds.push(...wikiLinkIds1205(current.connect));
    }

    // v1559: reward-derived links are handled once by getAutomaticRelated,
    // where both the reward and each edge are checked before the alias is resolved.
    const manual = resolveConnectedArticles(manualIds,id);
    const auto = getAutomaticRelated(type, id);
    const seen = new Set(manual.map(v => `${v.type}:${v.id}`));

    const combined = manual.concat(
        auto.filter(v => {
            const key = `${v.type}:${v.id}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        })
    ).filter(v => {
        const records = v.type === "character" ? characters
            : v.type === "story" ? storyArcs
            : v.type === "fruit" ? fruits
            : v.type === "useful" ? usefulArticles : [];
        if (v.type === type && String(v.id) === String(id)) return false;
        const target = wikiArticleTarget1205(records,v.id);
        return !!target && isPublicLinkedRecordVisible(target, v.type) && (!window.__wkLinkOpen1555||window.__wkLinkOpen1555(id,v.id));
    });

    if (!combined.length) {
        container.innerHTML = "";
        return;
    }

    const visibleCount = Math.min(4, combined.length);
    const hiddenCount = Math.max(0, combined.length - 4);

    const relatedAccent = (v) => {
        if (v.type === "character") return getCharacterStatusAccent(characterMap[v.id]?.status);
        if (v.type === "story") return getSagaAccent(storyArcs.find(x => x.id === v.id)?.saga);
        if (v.type === "fruit") return getFruitTypeAccent(fruitMap[v.id]?.type);
        if (v.type === "useful") return usefulTypeAccent(usefulArticleMap[v.id]?.type);
        return "#d8b45a";
    };

    container.innerHTML = `
        <div class="article-extra-title">🔗 Связанные статьи</div>
        <div class="related-grid">
            ${combined.map((v, index) => `
                <button
                    type="button"
                    class="related-card ${index >= visibleCount ? "related-extra is-hidden" : ""}"
                    style="--glow-color: ${relatedAccent(v)};"
                    data-wk-related-type="${v.type}" data-wk-related-id="${escapeAttribute(v.id)}"
                >
                    <span class="related-card-title">${v.icon} ${escapeHTML(v.label)}</span>
                    ${v.meta ? `<span class="related-card-meta">${escapeHTML(v.meta)}</span>` : ""}
                </button>
            `).join("")}
        </div>
        ${hiddenCount > 0 ? `
            <button type="button" class="related-toggle" data-expanded="0" onclick="toggleRelatedList('${map[type]}',this)">
                Показать ещё (${hiddenCount})
            </button>
        ` : ""}
    `;
    container.querySelectorAll('[data-wk-related-type][data-wk-related-id]').forEach(btn=>{btn.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openArticleByType(btn.dataset.wkRelatedType,btn.dataset.wkRelatedId,type);});});
}

/* Grouped global search */
/* v1205: keep ambiguous identifiers out of public search/navigation. */
function wikiArticleId1205(id) {
    return (typeof id === 'string' && id.trim() !== '' && id === id.trim()) || (typeof id === 'number' && Number.isSafeInteger(id));
}
function wikiUniqueArticleRows1205(rows) {
    // Keep insertion order; mark every duplicate as ambiguous (including string/number collisions).
    const unique = new Map();
    for (const r of rows) {
        if (!r || !wikiArticleId1205(r.id)) continue;
        const k=String(r.id);
        unique.set(k, unique.has(k) ? null : r);
    }
    return Array.from(unique.values()).filter(Boolean);
}
function wikiArticleTarget1205(rows,id) {
    if (!wikiArticleId1205(id)) return null;
    const key=String(id); let found=null;
    for (const r of rows) {
        if (!r || !wikiArticleId1205(r.id) || String(r.id)!==key) continue;
        if (found) return null;
        found=r;
    }
    return found;
}
function wikiLinkIds1205(value) {
    return (Array.isArray(value)?value:typeof value==='string'?value.split(/[,;\n\r]+/):[])
      .filter(v=>typeof v==='string'||typeof v==='number').map(v=>String(v).trim()).filter(Boolean);
}
/* v1206: validate all import identities before mutating any collection. */
function wikiEditorIdKey1206(id) { return String(id).replace(/\//g,'_'); }
function wikiEditorImport1206(data, types, normalize) {
    if (!data || !data.collections || typeof data.collections !== 'object' || Array.isArray(data.collections)) throw new Error('Неверная структура резервной копии.');
    const prepared=Object.create(null);
    for (const t of types) {
        const rows=data.collections[t];
        if (!Array.isArray(rows)) throw new Error('В резервной копии отсутствует раздел '+t);
        const seen=new Set();
        for (const r of rows) {
            if (!r || typeof r!=='object'||Array.isArray(r)||!wikiArticleId1205(r.id)) throw new Error('Некорректный ID в разделе '+t);
            const key=wikiEditorIdKey1206(r.id);
            if (seen.has(key)) throw new Error('Повторяющийся или конфликтующий ID: '+t+' / '+r.id);
            seen.add(key);
            if (Object.keys(r).some(k=>['__proto__','constructor','prototype'].includes(k))) throw new Error('Недопустимое поле в разделе '+t);
        }
        prepared[t]=rows.map(r=>normalize(t,r));
    }
    return prepared;
}
function wikiEditorIdConflict1206(rows, obj, id) {
    // v1266: rawValue is private to installLocalWikiEditor; this global helper
    // must not call it. Compare the actual stored ID, not a presentation value.
    const key=wikiEditorIdKey1206(id);
    return rows.some(r=>r!==obj && r && wikiEditorIdKey1206(
        r.__wikiRaw && Object.prototype.hasOwnProperty.call(r.__wikiRaw,'id') ? r.__wikiRaw.id : r.id
    )===key);
}
function searchMark(v,q){const s=String(v||''),qq=String(q||'').toLowerCase();if(!qq)return escapeHTML(s);const low=s.toLowerCase();let out='',i=0;while(true){const n=low.indexOf(qq,i);if(n<0){out+=escapeHTML(s.slice(i));break;}out+=escapeHTML(s.slice(i,n))+`<mark>${escapeHTML(s.slice(n,n+qq.length))}</mark>`;i=n+qq.length;}return out;}
function renderGlobalSearchResults(raw,targetId='globalSearchResults',visible=null){const c=document.getElementById(targetId);if(!c)return;const q=String(raw||'').trim().toLowerCase();if(!q){c.innerHTML='<div class="global-search-hint">Начни вводить название персонажа, арки, плода или статьи.</div>';return;}const groups=[['character','👤','Персонажи'],['story','📖','Сюжет'],['fruit','🍎','Плоды'],['useful','💡','Полезное']].map(x=>({type:x[0],icon:x[1],label:x[2],items:[]}));const add=(t,x)=>groups.find(g=>g.type===t).items.push(x);
    const rows=(arr,t)=>wkPublicRows1560(arr,t).filter(x=>!visible||visible(x,t));
    const searchCharacters=rows(characters,'character'), searchStories=rows(storyArcs,'story'), searchFruits=rows(fruits,'fruit'), searchUseful=rows(usefulArticles,'useful');
    const searchFruitIndex1281=new Map(searchFruits.map(v=>[String(v.id||''),v]));
    const fruitSearchTextForCharacter=x=>wkSearchFruitNames1560(x,searchFruitIndex1281);
    searchCharacters.forEach(x=>{if(wkMatch1119(x,'globalCharacter',[x.name,x.nickname,x.status,fruitSearchTextForCharacter(x),x.ship],q))add('character',{type:'character',id:x.id,name:x.name,meta:x.status||'Персонаж'});});
    searchStories.forEach(x=>{if(wkMatch1119(x,'globalStory',[x.name,x.saga,x.chapters,window.__wkStoryTextOpen1560?.(x)?x.description:''],q))add('story',{type:'story',id:x.id,name:`Арка: ${x.name}`,meta:x.saga||'Сюжет'});});
    searchFruits.forEach(x=>{const owners=getFruitOwnerIds(x.owner).map(id=>{const owner=characterMap[id];return owner&&isPublicLinkedRecordVisible(owner,'character')&&wkPublicPair1560(x,owner)?owner.name:'';}).filter(Boolean);if(wkMatch1119(x,'globalFruit',[x.name,x.type,...owners],q))add('fruit',{type:'fruit',id:x.id,name:x.name,meta:x.type||'Плод'});});
    searchUseful.forEach(x=>{if(wkMatch1119(x,'globalUseful',[x.name,x.description,x.type],q))add('useful',{type:'useful',id:x.id,name:x.name,meta:x.type||'Статья'});});
    c.innerHTML=groups.filter(g=>g.items.length).map(g=>`<div class="global-search-group"><div class="global-search-group-title">${g.icon} ${g.label}<span>${g.items.length}</span></div>${g.items.slice(0,12).map(x=>`<button type="button" class="global-search-result" data-wk-result-type="${x.type}" data-wk-result-id="${escapeAttribute(x.id)}"><span class="global-search-result-icon">${g.icon}</span><span class="global-search-result-main"><span class="global-search-result-name">${searchMark(x.name,q)}</span><span class="global-search-result-meta">${searchMark(x.meta,q)}</span></span></button>`).join('')}</div>`).join('')||'<div class="global-search-hint">Ничего не найдено.</div>';
    c.querySelectorAll('[data-wk-result-type][data-wk-result-id]').forEach(btn=>{btn.addEventListener('click',()=>openGlobalResult(btn.dataset.wkResultType,btn.dataset.wkResultId));});
}

/* Template helper — common cabin cards use <template>. */
function cabinAccentSourceCard(type, id) {
    const norm = value => String(value || '').replace(/^\s*Арка\s*:\s*/i, '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru');
    if (type === 'character') {
        const record = characterMap[id];
        const target = norm(record && record.name);
        return [...document.querySelectorAll('#characterList .character-grid-card, #characterList .character-status-item')]
            .find(el => norm(el.querySelector('.character-name')?.textContent) === target) || null;
    }
    if (type === 'fruit') {
        return [...document.querySelectorAll('#fruitsList [data-fruit-id]')]
            .find(el => String(el.dataset.fruitId) === String(id)) || null;
    }
    if (type === 'useful') {
        return [...document.querySelectorAll('#usefulList [data-useful-id]')]
            .find(el => String(el.dataset.usefulId) === String(id)) || null;
    }
    if (type === 'story') {
        const record = (storyArcs || []).find(x => String(x.id) === String(id));
        const target = norm(record && record.name);
        return [...document.querySelectorAll('#storyList .story-saga-item')]
            .find(el => norm(el.querySelector('.character-name, .card-title')?.textContent) === target) || null;
    }
    return null;
}

function copyCabinAccentStyle(source, target) {
    if (!source || !target) return;
    const properties = ['--user-accent', '--glow-color', 'background-image', 'background-color', 'border-color', 'border-left-color', 'box-shadow'];
    properties.forEach(prop => {
        const value = source.style.getPropertyValue(prop);
        if (value) target.style.setProperty(prop, value, source.style.getPropertyPriority(prop) || 'important');
    });
    const accentKey = source.getAttribute('data-wiki-accent');
    if (accentKey) {
        target.setAttribute('data-wiki-accent-managed', '1');
        target.setAttribute('data-wiki-accent', accentKey);
    }
    const sourceBadge = source.querySelector('.character-status-badge, .fruit-type-badge, .useful-type-badge');
    const targetBadge = target.querySelector('.character-status-badge, .fruit-type-badge, .useful-type-badge');
    if (sourceBadge && targetBadge) {
        ['--user-accent', 'color', 'border-color', 'background-color', 'box-shadow'].forEach(prop => {
            const value = sourceBadge.style.getPropertyValue(prop);
            if (value) targetBadge.style.setProperty(prop, value, sourceBadge.style.getPropertyPriority(prop) || 'important');
        });
        const badgeAccentKey = sourceBadge.getAttribute('data-wiki-accent');
        if (badgeAccentKey) {
            targetBadge.setAttribute('data-wiki-accent-managed', '1');
            targetBadge.setAttribute('data-wiki-accent', badgeAccentKey);
        }
    }
}

function fallbackCabinAccent(target, color) {
    if (!target || target.style.getPropertyValue('background-image')) return;
    const match = String(color || '').match(/^#([\da-f]{6})$/i);
    if (!match) return;
    const hex = match[1];
    const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
    const rgba = a => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
    target.style.setProperty('--user-accent', `#${hex}`, 'important');
    target.style.setProperty('--glow-color', rgba(.66), 'important');
    target.style.setProperty('background-image', `linear-gradient(108deg, ${rgba(.42)} 0%, ${rgba(.17)} 38%, ${rgba(.035)} 86%)`, 'important');
    target.style.setProperty('border-color', rgba(.58), 'important');
    target.style.setProperty('border-left-color', `#${hex}`, 'important');
    target.style.setProperty('box-shadow', `0 0 0 1px ${rgba(.15)}, 0 7px 22px ${rgba(.13)}`, 'important');
}

function cabinCardMediaMarkup(type,id){
    let record=null,url='',alt='',x=50,y=50,zoom=100,mode='cover';
    if(type==='character'){
        record=characterMap[id];
        url=record&&record.person_link&&record.person_link!=='Нет'?String(record.person_link).trim():'';
        alt=record&&record.name?record.name:'';
        const rawX=Number(record&&record.person_image_position_x),rawY=Number(record&&record.person_image_position),rawZoom=Number(record&&record.person_image_zoom);
        x=Number.isFinite(rawX)?Math.max(0,Math.min(100,rawX)):50;
        y=Number.isFinite(rawY)?Math.max(0,Math.min(100,rawY)):50;
        zoom=Number.isFinite(rawZoom)?Math.max(100,Math.min(250,rawZoom)):100;
        mode='cover';
    }else if(type==='fruit'){
        record=fruitMap[id];
        url=record&&record.image&&record.image!=='Нет'?String(record.image).trim():'';
        alt=record&&record.name?record.name:'';
        const rawX=Number(record&&record.image_position_x),rawY=Number(record&&record.image_position),rawZoom=Number(record&&record.image_zoom);
        x=Number.isFinite(rawX)?Math.max(0,Math.min(100,rawX)):50;y=Number.isFinite(rawY)?Math.max(0,Math.min(100,rawY)):50;zoom=Number.isFinite(rawZoom)?Math.max(100,Math.min(250,rawZoom)):100;
        mode='contain';
    }else if(type==='story'){
        record=storyArcs.find(item=>String(item.id)===String(id));
        url=record&&record.image&&record.image!=='Нет'?String(record.image).trim():'';
        alt=record&&record.name?record.name:'';
        const rawX=Number(record&&record.image_position_x),rawY=Number(record&&record.image_position),rawZoom=Number(record&&record.image_zoom);
        x=Number.isFinite(rawX)?Math.max(0,Math.min(100,rawX)):50;y=Number.isFinite(rawY)?Math.max(0,Math.min(100,rawY)):50;zoom=Number.isFinite(rawZoom)?Math.max(100,Math.min(250,rawZoom)):100;
        mode='cover';
    }
    if(!url||!record||(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(record) : record.__wikiSpoiler))return '';
    const imageStyle=(type==='character'||type==='fruit'||type==='story')
        ? `object-position:${x}% ${y}%;transform:scale(${zoom/100});transform-origin:${x}% ${y}%;`
        : 'object-position:center center;';
    const fallbackUrls = type==='character' && record && Array.isArray(record.person_link_fallbacks) ? record.person_link_fallbacks : [];
    return `<div class="cabin-card-media cabin-card-media-${type}"><img src="${escapeAttribute(url)}" alt="${escapeAttribute(alt)}" data-wiki-fallbacks="${escapeAttribute(JSON.stringify(fallbackUrls))}" loading="lazy" decoding="async" style="${imageStyle}" onerror="if(!window.__wikiTryPortraitImage(this)){this.parentElement.classList.add('is-missing');this.remove();}"></div>`;
}
function mountWikiTemplateCard(container,item){
    const t=document.getElementById('wikiCardTemplate');if(!t)return;
    const n=t.content.firstElementChild.cloneNode(true);
    n.className=`character-item cabin-media-card ${item.itemClass||''}`;
    n.style.setProperty('--glow-color',item.glowColor||'rgba(148,163,184,.38)');
    const mediaMarkup=cabinCardMediaMarkup(item.type,item.id);
    if(mediaMarkup)n.insertAdjacentHTML('afterbegin',mediaMarkup);
    n.querySelector('.character-name').innerHTML=item.hideIcon ? escapeHTML(item.label) : `${item.icon||''} ${escapeHTML(item.label)}`;
    const meta=n.querySelector('.character-meta');
    meta.innerHTML=item.metaHTML||'';meta.style.display=item.metaHTML?'':'none';
    const host=n.querySelector('.favorite-list-toggle');
    const tmp=document.createElement('span');tmp.innerHTML=favoriteStarHTML(item.type,item.id);
    const star=tmp.firstElementChild;if(star)host.replaceWith(star);else host.remove();
    n.addEventListener('click',()=>openFavoriteArticle(item.type,item.id));
    const s=n.querySelector('.favorite-list-star');if(s)s.addEventListener('click',e=>e.stopPropagation());
    const accentSource = cabinAccentSourceCard(item.type, item.id);
    if (accentSource) copyCabinAccentStyle(accentSource, n);
    else fallbackCabinAccent(n, item.glowColor);
    container.appendChild(n);
}

/* Theme */
function applyTheme(t){if(t==='sepia')t='light';themeName=new Set(['default','ocean','light','mugiwara','paper']).has(t)?t:'default';document.body.dataset.theme=themeName;localStorage.setItem('onePieceWikiTheme',themeName);document.querySelectorAll('[data-theme-value]').forEach(b=>b.classList.toggle('active',b.dataset.themeValue===themeName));}
function setupCabinMeta(){const v=document.getElementById('wikiVersion');if(v)v.textContent=WIKI_VERSION;applyTheme(themeName);document.querySelectorAll('[data-theme-value]').forEach(b=>b.addEventListener('click',()=>{applyTheme(b.dataset.themeValue);syncUrl();}));}

/* Image zoom/pan */
function updateImageTransform(){const i=document.getElementById('imageViewerImage'),l=document.getElementById('imageZoomLabel');if(i)i.style.transform=`translate(${imagePanX}px,${imagePanY}px) scale(${imageZoom})`;if(l)l.textContent=`${Math.round(imageZoom*100)}%`;}
function imageZoomIn(){imageZoom=Math.min(4,imageZoom+.25);updateImageTransform()}function imageZoomOut(){imageZoom=Math.max(.5,imageZoom-.25);updateImageTransform()}function imageZoomReset(){imageZoom=1;imagePanX=0;imagePanY=0;updateImageTransform()}function imageZoomFit(){imageZoomReset()}
const __openImageW2=openImageViewer;openImageViewer=function(url){imageZoomReset();__openImageW2(url);updateImageTransform();};
function setupImageGestures(){const i=document.getElementById('imageViewerImage');if(!i||i.dataset.wikiGestures)return;i.dataset.wikiGestures='1';i.addEventListener('wheel',e=>{e.preventDefault();e.deltaY<0?imageZoomIn():imageZoomOut()},{passive:false});i.addEventListener('dblclick',e=>{e.preventDefault();imageZoom=imageZoom===1?2:1;imagePanX=0;imagePanY=0;updateImageTransform()});i.addEventListener('pointerdown',e=>{if(imageZoom<=1)return;i.setPointerCapture(e.pointerId);i.classList.add('dragging');imageDragStart={x:e.clientX,y:e.clientY,px:imagePanX,py:imagePanY}});i.addEventListener('pointermove',e=>{if(!imageDragStart)return;imagePanX=imageDragStart.px+e.clientX-imageDragStart.x;imagePanY=imageDragStart.py+e.clientY-imageDragStart.y;updateImageTransform()});const end=()=>{imageDragStart=null;i.classList.remove('dragging')};i.addEventListener('pointerup',end);i.addEventListener('pointercancel',end);}

/* Browser state restoration */
function restoreWikiState(){restoringFromHistory=true;const p=new URLSearchParams(location.search);window.__wkCabRoute1101=p.get('tab')==='favorites'&&['deck','shipyard'].includes(p.get('cab'))?p.get('cab'):null;applyTheme(p.get('theme')||themeName);const m=[['search','q'],['storySearch','storyq'],['rewardSearch','rewardq'],['fruitSearch','fruitq'],['usefulSearch','usefulq']];m.forEach(([id,k])=>{const e=document.getElementById(id);if(e&&p.has(k))e.value=p.get(k)||''});if(p.has('status'))characterStatusFilter=p.get('status')||'';if(p.has('chararc'))characterArcFilter=p.get('chararc')||'__all__';if(p.has('charsaga'))characterSagaFilter=p.get('charsaga')||'__all__';renderCharacterArcSagaFilters();const caf=document.getElementById('characterArcFilter');if(caf)caf.value=characterArcFilter;const csf=document.getElementById('characterSagaFilter');if(csf)csf.value=characterSagaFilter;if(p.has('page'))characterCurrentPage=Math.max(1,parseInt(p.get('page')||'1',10));const cs=document.getElementById('sort');if(cs&&p.get('charsort'))cs.value=p.get('charsort');storyDisplayMode='sagas';storySelectedSaga='';storyExpandedSagas=new Set();storySelectedSaga=p.get('storysaga')||'';if(storySelectedSaga)storyExpandedSagas.add(storySelectedSaga);const pairs=[['rewardSort','rewardsort'],['rewardArcFilter','rewardarc'],['rewardSagaFilter','rewardsaga'],['rewardMinFilter','rewardmin'],['rewardMaxFilter','rewardmax']];pairs.forEach(([id,k])=>{const e=document.getElementById(id);if(e&&p.has(k))e.value=p.get(k)});const ka=document.getElementById('kaToggle');if(ka&&p.has('ka'))ka.checked=p.get('ka')==='1';if(p.has('rewardpage'))rewardCurrentPage=Math.max(1,parseInt(p.get('rewardpage')||'1',10));const ft=document.getElementById('fruitTypeFilter');if(ft&&p.has('fruittype'))ft.value=p.get('fruittype')||'__all__';if(p.has('fruitpage'))fruitCurrentPage=Math.max(1,parseInt(p.get('fruitpage')||'1',10));if(p.has('usefultype'))usefulTypeFilter=p.get('usefultype')||'';if(p.has('usefulpage'))usefulCurrentPage=Math.max(1,parseInt(p.get('usefulpage')||'1',10));renderFruitStats();applyCharacterSearch(false);applyStorySearch();applyRewardFilters();applyFruitFilter();renderUsefulList();renderFavoritesList();renderRecentVisits();const initialTab=document.body.dataset.activeTab;const tab=panoScene1327()?'characters':WIKI_TABS.includes(p.get('tab'))?p.get('tab'):(WIKI_TABS.includes(initialTab)?initialTab:'characters');window.__wikiInternalNavigation=true;__switchTabW2(tab);updateMobileBottomNav(tab);window.__wikiInternalNavigation=false;scheduleVisibleCatalogPaginationRefresh(tab);const at=p.get('article'),ai=p.get('id');if(at&&ai){const f={character:()=>openCharacterArticle(ai,'history'),story:()=>openStoryArticle(ai,'history'),fruit:()=>openFruitArticle(ai,'history'),useful:()=>openUsefulArticle(ai,'history')}[at];if(f)f();}else{appArticleState=null;writeUrl('replace');}updatePageTitle();restoringFromHistory=false;}
window.addEventListener('popstate',(event)=>{
    if(event.state?.__wikiBaseEntry){history.back();return;}
    let isPano=false;
    // Prevent synchronous native subtab observers from rewriting the incoming entry.
    restoringFromHistory=true;
    try{isPano=window.__wkPanoHistory1327?.()===true;}finally{restoringFromHistory=false;}
    if(isPano)restoreWikiState();else wikiTransition(restoreWikiState,'history');
});

/* URL-aware filter wrappers */
const __scsf=setCharacterStatusFilter;setCharacterStatusFilter=function(v){const r=__scsf(v);syncUrl();return r};const __srp=setRewardPage;setRewardPage=function(v){const r=__srp(v);syncUrl();return r};const __scp=setCharacterPage;setCharacterPage=function(v){const r=__scp(v);syncUrl();return r};if(typeof setFruitTypeFilter==='function'){const __sft=setFruitTypeFilter;setFruitTypeFilter=function(v){const r=__sft(v);syncUrl();return r}}const __sutf=setUsefulTypeFilter;setUsefulTypeFilter=function(v){const r=__sutf(v);syncUrl();return r};const __ssd=setStoryDisplayMode;setStoryDisplayMode=function(v){const r=__ssd(v);if(v==='sagas')storySelectedSaga='';syncUrl();return r};const __oss=openStorySaga;openStorySaga=function(v){storySelectedSaga=v;const r=__oss(v);syncUrl();return r};
['search','storySearch','rewardSearch','rewardSort','rewardArcFilter','rewardSagaFilter','rewardMinFilter','rewardMaxFilter','kaToggle','fruitSearch','usefulSearch','fruitTypeFilter'].forEach(id=>{const e=document.getElementById(id);if(e){e.addEventListener('input',syncUrl);e.addEventListener('change',syncUrl)}});

/* Wrap article openers */
function __wikiEnsureTab(tabName) {
    const active = document.querySelector('.section.active');
    const activeName = active ? active.id.replace(/Section$/, '') : '';
    if (activeName !== tabName) {
        window.__wikiInternalNavigation = true;
        try { __switchTabW2(tabName); }
        finally { window.__wikiInternalNavigation = false; }
    }
}

const __oca=openCharacterArticle;
openCharacterArticle=function(id,source='characters'){
    const fromHistory=restoringFromHistory;
    const run=()=>{
        __wikiEnsureTab('characters');
        __oca(id,source);
        setArticleState('character',id);
        const x=characterMap[id];
        const path=[];
        if(['favorites','recent'].includes(source))path.push({label:'Каюта',action:"switchTab('favorites')"});
        else if(source==='story')path.push({label:'Сюжет',action:"switchTab('story')"});
        else if(source==='rewards')path.push({label:'Награды',action:"switchTab('rewards')"});
        else if(source==='fruits')path.push({label:'Плоды',action:"switchTab('fruits')"});
        path.push({label:'Персонажи',action:"switchTab('characters')"},{label:x?.name||id});
        setCrumb('characterArticleBreadcrumbs',path);
        renderRelated('character',id);
        setArticleNav('characterArticleNav','character',id);
        if(!fromHistory)writeUrl('push');
    };
    return fromHistory?run():wikiTransition(run,'article');
};

const __osa=openStoryArticle;
openStoryArticle=function(id,source='story'){
    const fromHistory=restoringFromHistory;
    const run=()=>{
        __wikiEnsureTab('story');
        __osa(id,source);
        setArticleState('story',id);
        const x=storyArcs.find(a=>a.id===id);
        setCrumb('storyArticleBreadcrumbs',[{label:'Сюжет',action:"switchTab('story')"},{label:x?.saga||'Сюжет'},{label:x?`${storyKindLabel(x)}: ${x.name}`:id}]);
        renderRelated('story',id);
        setArticleNav('storyArticleNav','story',id);
        if(!fromHistory)writeUrl('push');
    };
    return fromHistory?run():wikiTransition(run,'article');
};

const __ofa=openFruitArticle;
openFruitArticle=function(id,source='fruits'){
    const fromHistory=restoringFromHistory;
    const run=()=>{
        __wikiEnsureTab('fruits');
        __ofa(id,source);
        setArticleState('fruit',id);
        const x=fruitMap[id];
        const root=['characters','character'].includes(source)?{label:'Персонажи',action:"switchTab('characters')"}:['favorites','recent'].includes(source)?{label:'Каюта',action:"switchTab('favorites')"}:null;
        const bc=[];
        if(root)bc.push(root);
        bc.push({label:'Плоды',action:"switchTab('fruits')"},{label:x?.name||id});
        setCrumb('fruitArticleBreadcrumbs',bc);
        renderRelated('fruit',id);
        setArticleNav('fruitArticleNav','fruit',id);
        if(!fromHistory)writeUrl('push');
    };
    return fromHistory?run():wikiTransition(run,'article');
};

const __oua=openUsefulArticle;
openUsefulArticle=function(id,source='useful'){
    const fromHistory=restoringFromHistory;
    const run=()=>{
        __wikiEnsureTab('useful');
        __oua(id,source);
        setArticleState('useful',id);
        const x=usefulArticleMap[id];
        const bc=[];
        if(source==='fruits')bc.push({label:'Плоды',action:"switchTab('fruits')"});
        else if(['favorites','recent'].includes(source))bc.push({label:'Каюта',action:"switchTab('favorites')"});
        bc.push({label:'Полезное',action:"switchTab('useful')"},{label:x?.name||id});
        setCrumb('usefulArticleBreadcrumbs',bc);
        renderRelated('useful',id);
        setArticleNav('usefulArticleNav','useful',id);
        if(!fromHistory)writeUrl('push');
    };
    return fromHistory?run():wikiTransition(run,'article');
};

// Use the same destination as each visible «Назад к…» label, in all layouts.
closeCharacterArticle=function(){return articleBack(characterArticleBackTarget);};
closeStoryArticle=function(){return articleBack(storyArticleBackTarget);};
closeFruitArticle=function(){return articleBack(fruitArticleBackTarget);};
closeUsefulArticle=function(){return articleBack(usefulArticleBackTarget);};

/* ---------- Story: saga accordion navigation ---------- */
let storyExpandedSagas = new Set();
storyDisplayMode = 'sagas';
storySelectedSaga = '';

function storySagaGroups(list) {
    const grouped = {};
    list.forEach(arc => {
        const saga = arc.saga && arc.saga !== 'Нет' ? arc.saga : 'Без саги';
        if (!grouped[saga]) grouped[saga] = [];
        grouped[saga].push(arc);
    });
    return grouped;
}

function renderStoryAccordionFinal() {
    if (window.__wkCatalogLazy1276?.("story", "applyStorySearch")) return;
    const container = document.getElementById('storyList');
    if (!container) return;

    const visibleStoryArcs = storyArcs.filter(arc => !(window.__wikiIsSpoilerActive ? window.__wikiIsSpoilerActive(arc,"story") : arc.__wikiSpoiler));
    const query = (document.getElementById('storySearch')?.value || '').trim().toLocaleLowerCase('ru');

    // При поиске показываем только подходящие арки плоским списком.
    // Саги не участвуют в поиске и не отображаются в результатах.
    if (query) {
        const matchingArcs = visibleStoryArcs.filter(arc =>
            String(arc.name || '').toLocaleLowerCase('ru').includes(query)
        );
        if (!matchingArcs.length) {
            container.innerHTML = '<div class="no-results">Арки не найдены.</div>';
            return;
        }
        container.innerHTML = matchingArcs.map(arc => {
            const meta = storyArcCountMetaHTML(arc);
            return `
                <div class="catalog-item-shell story-arc-child">
                    <div class="character-item story-saga-item ${getStorySagaClass(arc.saga)}"
                         onclick="openStoryArticle('${escapeAttribute(arc.id)}')">
                        <div class="character-name card-title">${escapeHTML(arc.name)}</div>
                        ${meta ? `<div class="character-meta card-meta-right">${meta}</div>` : ''}
                    </div>
                    ${typeof favoriteSideHTML === 'function' ? favoriteSideHTML('story', arc.id) : ''}
                </div>
            `;
        }).join('');
        return;
    }

    const list = visibleStoryArcs.slice();
    const grouped = storySagaGroups(list);
    const sagas = Object.keys(grouped);

    if (!sagas.length) {
        container.innerHTML = '<div class="no-results">Саги не найдены.</div>';
        return;
    }

    // If search matches only arcs, open their parent sagas automatically.
    if (query) {
        sagas.forEach(saga => {
            const sagaMatches = saga.toLowerCase().includes(query);
            const arcMatches = grouped[saga].some(arc =>
                [arc.name, arc.chapters, arc.description, arc.key]
                    .filter(Boolean).join(' ').toLowerCase().includes(query)
            );
            if (arcMatches && !sagaMatches) storyExpandedSagas.add(saga);
        });
    }

    container.innerHTML = sagas.map(saga => {
        const sagaClass = getStorySagaClass(saga);
        const arcs = grouped[saga];
        const isOpen = storyExpandedSagas.has(saga);
        const visibleArcs = query && !saga.toLowerCase().includes(query)
            ? arcs.filter(arc => [arc.name, arc.chapters, arc.description, arc.key]
                .filter(Boolean).join(' ').toLowerCase().includes(query))
            : arcs;

        return `
            <div class="story-saga-group ${isOpen ? 'is-open' : ''}">
                <div
                    class="character-item story-saga-item story-saga-folder ${sagaClass}"
                    data-story-saga="${escapeAttribute(saga)}"
                    onclick="openStorySaga('${escapeAttribute(saga)}')"
                    aria-expanded="${isOpen ? 'true' : 'false'}"
                >
                    <div class="character-name card-title">
                        ${escapeHTML(saga)}
                    </div>
                    <div class="character-meta card-meta-right">
                        ${storySagaCountMetaHTML(arcs.length, saga)}
                    </div>
                    <span class="story-saga-arrow ${isOpen ? 'is-open' : ''}" aria-hidden="true"></span>
                </div>

                <div class="story-saga-arcs" ${isOpen ? '' : 'hidden'}>
                    ${visibleArcs.map(arc => {
                        const meta = storyArcCountMetaHTML(arc);
                        return `
                            <div class="catalog-item-shell story-arc-child">
                                <div
                                    class="character-item story-saga-item ${getStorySagaClass(arc.saga)}"
                                    data-story-saga="${escapeAttribute(arc.saga || 'Без саги')}"
                                    data-story-arc-id="${escapeAttribute(arc.id)}"
                                    onclick="openStoryArticle('${escapeAttribute(arc.id)}')"
                                >
                                    <div class="character-name card-title">
                                        ${escapeHTML(arc.name)}
                                    </div>
                                    ${meta ? `<div class="character-meta card-meta-right">${meta}</div>` : ''}
                                </div>
                                ${typeof favoriteSideHTML === 'function' ? favoriteSideHTML('story', arc.id) : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function openStorySaga(saga) {
    if (storyExpandedSagas.has(saga)) {
        storyExpandedSagas.delete(saga);
    } else {
        storyExpandedSagas.add(saga);
    }
    storySelectedSaga = storyExpandedSagas.size === 1 ? [...storyExpandedSagas][0] : '';
    storyDisplayMode = 'sagas';
    renderStoryAccordionFinal();
    syncUrl();
}

function setStoryDisplayMode(mode) {
    // Kept for URL/backward compatibility; the Story tab is always saga-first now.
    storyDisplayMode = 'sagas';
    if (mode === 'sagas') storyExpandedSagas.clear();
    renderStoryAccordionFinal();
    syncUrl();
}

function updateStoryDisplayModeButtons() {
    const searchInput = document.getElementById('storySearch');
    if (searchInput) searchInput.placeholder = 'Поиск саги или арки...';
    const arcsButton = document.getElementById('storyModeArcs');
    const sagasButton = document.getElementById('storyModeSagas');
    if (arcsButton) arcsButton.remove();
    if (sagasButton) sagasButton.remove();
}

function applyStoryAccordionSearchFinal() {
    // The renderer applies the actual name-only search; the old computed list was unused.
    renderStoryAccordionFinal();
}

/* ---------- Template cards are actually used by the Cabin ---------- */
let favoriteExpandedCategories = new Set();

function favoriteCategoryInfo(type) {
    const map = {
        character: { key: 'characters', label: 'Персонажи', icon: '👤', color: '#b47ae0' },
        story:     { key: 'story',      label: 'Сюжет',      icon: '📖', color: '#72b9e4' },
        fruit:     { key: 'fruits',     label: 'Плоды',      icon: '🍎', color: '#d5656e' },
        useful:    { key: 'useful',     label: 'Полезное',   icon: '💡', color: '#f1b85b' }
    };
    return map[type] || null;
}

function favoriteCategoryCountLabel(count) {
    const n = Math.abs(Number(count) || 0);
    const mod10 = n % 10;
    const mod100 = n % 100;
    let word = 'статей';
    if (mod10 === 1 && mod100 !== 11) word = 'статья';
    else if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) word = 'статьи';
    return `${n} ${word}`;
}

function toggleFavoriteCategory(category) {
    if (favoriteExpandedCategories.has(category)) {
        favoriteExpandedCategories.delete(category);
    } else {
        favoriteExpandedCategories.add(category);
    }
    renderFavoritesList();
}

renderFavoritesList = function() {
    const groups = {
        characters: [],
        story: [],
        fruits: [],
        useful: []
    };

    favoriteKeys.forEach(key => {
        const data = favoriteDisplayData(key);
        if (!data) return;

        let item = null;
        let icon = '';
        let label = '';
        let metaHTML = '';
        let itemClass = '';
        let glowColor = '';

        if (data.type === 'character') {
            item = characterMap[data.id];
            icon = '👤';
            label = item?.name || '';
            if (item) {
                const b = characterStatusBadge(item.status);
                metaHTML = b;
                itemClass = `character-status-item ${getCharacterStatusClass(item.status)}`;
                glowColor = getCharacterStatusAccent(item.status);
            }
        } else if (data.type === 'story') {
            item = storyArcs.find(x => x.id === data.id);
            icon = '📖';
            label = item ? `Арка: ${item.name}` : '';
            if (item) {
                metaHTML = storyArcCountMetaHTML(item);
                itemClass = `story-saga-item ${getStorySagaClass(item.saga)}`;
                glowColor = getSagaAccent(item.saga);
            }
        } else if (data.type === 'fruit') {
            item = fruitMap[data.id];
            icon = '🍎';
            label = item?.name || '';
            if (item) {
                metaHTML = fruitTypeBadge(item.type);
                itemClass = `fruit-item fruit-border-${fruitTypeClass(item.type)}`;
                glowColor = getFruitTypeAccent(item.type);
            }
        } else if (data.type === 'useful') {
            item = usefulArticleMap[data.id];
            icon = '💡';
            label = item?.name || '';
            if (item) {
                metaHTML = usefulTypeBadge(item.type);
                itemClass = `useful-favorite-item ${usefulTypeClass(item.type)}`;
                glowColor = usefulTypeAccent(item.type);
            }
        }

        const category = favoriteCategoryInfo(data.type);
        if (item && label && category && wkPublicRecord1560(data.type,data.id)) {
            groups[category.key].push({ ...data, icon, label, metaHTML, itemClass, glowColor });
        }
    });

    const container = document.getElementById('favoritesList');
    if (!container) return;
    container.innerHTML = '';

    const orderedCategories = ['characters', 'story', 'fruits', 'useful'];
    const nonEmpty = orderedCategories.filter(key => groups[key].length);

    if (!nonEmpty.length) {
        container.innerHTML = '<div class="favorite-empty">Здесь пока нет избранных статей.<br>Открой статью и нажми «☆ Добавить в избранное».</div>';
        return;
    }

    const typeByKey = {
        characters: 'character',
        story: 'story',
        fruits: 'fruit',
        useful: 'useful'
    };

    nonEmpty.forEach(key => {
        const type = typeByKey[key];
        const category = favoriteCategoryInfo(type);
        const items = groups[key];
        const isOpen = favoriteExpandedCategories.has(key);

        const group = document.createElement('div');
        group.className = `favorite-category-group ${isOpen ? 'is-open' : ''}`;
        group.style.setProperty('--favorite-category-accent', category.color);

        const folder = document.createElement('div');
        folder.className = 'character-item favorite-category-folder';
        folder.style.setProperty('--favorite-category-accent', category.color);
        folder.setAttribute('role', 'button');
        folder.setAttribute('tabindex', '0');
        folder.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        folder.innerHTML = `
            <div class="character-name card-title">${category.icon} ${escapeHTML(category.label)}</div>
            <div class="character-meta card-meta-right">
                <span class="favorite-category-count">${favoriteCategoryCountLabel(items.length)}</span>
            </div>
            <span class="favorite-category-arrow ${isOpen ? 'is-open' : ''}" aria-hidden="true"></span>
        `;
        folder.addEventListener('click', () => toggleFavoriteCategory(key));
        folder.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFavoriteCategory(key);
            }
        });
        group.appendChild(folder);

        const list = document.createElement('div');
        list.className = 'favorite-category-items';
        if (!isOpen) list.hidden = true;

        items.forEach(item => mountWikiTemplateCard(list, { ...item, hideIcon: true }));
        group.appendChild(list);
        container.appendChild(group);
    });
};

renderRecentVisits = function() {
    const prepared=[];
    recentVisits.forEach(visit=>{
        let item=null,icon='',label='',metaHTML='',itemClass='',glowColor='';
        if(visit.type==='character'){item=characterMap[visit.id];icon='👤';label=item?.name||'';if(item){const b=characterStatusBadge(item.status);metaHTML=b;itemClass=`character-status-item ${getCharacterStatusClass(item.status)}`;glowColor=getCharacterStatusAccent(item.status);}}
        else if(visit.type==='story'){item=storyArcs.find(x=>x.id===visit.id);icon='📖';label=item?`Арка: ${item.name}`:'';if(item){metaHTML=storyArcCountMetaHTML(item);itemClass=`story-saga-item ${getStorySagaClass(item.saga)}`;glowColor=getSagaAccent(item.saga);}}
        else if(visit.type==='fruit'){item=fruitMap[visit.id];icon='🍎';label=item?.name||'';if(item){metaHTML=fruitTypeBadge(item.type);itemClass=`fruit-item fruit-border-${fruitTypeClass(item.type)}`;glowColor=getFruitTypeAccent(item.type);}}
        else if(visit.type==='useful'){item=usefulArticleMap[visit.id];icon='💡';label=item?.name||'';if(item){metaHTML=usefulTypeBadge(item.type);itemClass=`useful-favorite-item ${usefulTypeClass(item.type)}`;glowColor=usefulTypeAccent(item.type);}}
        if(item&&label)prepared.push({...visit,icon,label,metaHTML,itemClass,glowColor});
    });
    const c=document.getElementById('recentVisitsList');if(!c)return;c.innerHTML='';
    if(!prepared.length){c.innerHTML='<div class="recent-empty">История посещений пока пуста.</div>';return;}
    prepared.forEach(item=>mountWikiTemplateCard(c,item));
};

/* ---------- URL restoration must run once at startup ---------- */
function bootWiki20(){
    // Capture the entry BEFORE restoreWikiState replaces its history metadata.
    const existingEntry1336=history.state;
    updatePageTitle();
setupCabinMeta();
    setupImageGestures();
    // v1340: restoreWikiState immediately renders both lists. Avoid a second
    // construction with pre-restore theme/filter state behind the Panorama veil.
    if(!panoScene1327()){renderFavoritesList();renderRecentVisits();}
    restoreWikiState();

    /*
       Mobile browser history guard:
       the initially opened Wiki page is the current browser entry.
       Add one explicit Wiki-main entry so that Back from an article
       returns to the main Wiki view before leaving the page.
    */
    if (!window.__wkLinks1415?.current() && !panoScene1327() && !existingEntry1336?.opWiki && !existingEntry1336?.__wikiMainEntry && !existingEntry1336?.__wikiBaseEntry && !existingEntry1336?.__wikiGuard1336) {
        const baseUrl = new URL(location.href);
        baseUrl.search = urlParams().toString();
        baseUrl.hash = '';
        history.replaceState({__wikiBaseEntry:true, __wikiGuard1336:true, opWiki:true, params:Object.fromEntries(urlParams().entries())}, '', baseUrl.href);
        history.pushState({__wikiMainEntry:true, __wikiGuard1336:true, opWiki:true, params:Object.fromEntries(urlParams().entries())}, '', baseUrl.href);
    }

    if (document.body.dataset.activeTab === "story" && typeof renderStoryAccordionFinal === "function") {
        renderStoryAccordionFinal();
    }
}

bootWiki20();

/* Touch pinch-to-zoom for the image viewer */
(function setupImagePinch(){
    const image=document.getElementById('imageViewerImage');
    if(!image || image.dataset.wikiPinch) return;
    image.dataset.wikiPinch='1';
    const pointers=new Map();
    let startDistance=0;
    let startZoom=1;
    const distance=()=>{const a=[...pointers.values()];if(a.length<2)return 0;return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
    image.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){startDistance=distance();startZoom=imageZoom;}});
    image.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2&&startDistance>0){imageZoom=Math.max(.5,Math.min(4,startZoom*(distance()/startDistance)));updateImageTransform();}});
    const end=e=>{pointers.delete(e.pointerId);if(pointers.size<2){startDistance=0;startZoom=imageZoom;}};
    image.addEventListener('pointerup',end);image.addEventListener('pointercancel',end);
})();

/* FINAL FIX v7 — place global search immediately after the centered tab group. */
function positionGlobalSearchNextToTabs() {
    const nav = document.querySelector('.main-tabs');
    const tabs = document.querySelector('.main-tabs-center');
    const search = document.querySelector('.main-tabs > .global-search-trigger');
    if (!nav || !tabs || !search) return;

    if (window.innerWidth <= 700) {
        search.style.removeProperty('--global-search-left');
        return;
    }

    const navRect = nav.getBoundingClientRect();
    const tabsRect = tabs.getBoundingClientRect();
    const gap = 8;
    const desiredLeft = tabsRect.right - navRect.left + gap;

    search.style.setProperty('--global-search-left', Math.round(desiredLeft) + 'px');
    search.style.display = 'inline-flex';
    search.style.visibility = 'visible';
    search.style.opacity = '1';
}

window.addEventListener('resize', positionGlobalSearchNextToTabs);
window.addEventListener('load', positionGlobalSearchNextToTabs);
requestAnimationFrame(positionGlobalSearchNextToTabs);
setTimeout(positionGlobalSearchNextToTabs, 0);

/* ============================================================
   ЛОКАЛЬНЫЙ РЕДАКТОР СТАТЕЙ И СПОЙЛЕРЫ
   Данные сохраняются в localStorage; JSON используется для резервной копии.
   ============================================================ */
(function installLocalWikiEditor(){
    'use strict';
    const STORAGE_KEY = 'onePieceWikiLocalContentV1';
    const collections = {
        character: {label:'Персонажи', plural:'Персонажи', array:characters, icon:'👤'},
        story: {label:'Сюжет', plural:'Арки сюжета', array:storyArcs, icon:'📖'},
        reward: {label:'Награды', plural:'Награды', array:rewards, icon:'💰'},
        fruit: {label:'Плоды', plural:'Дьявольские плоды', array:fruits, icon:'🍎'},
        useful: {label:'Полезное', plural:'Полезные статьи', array:usefulArticles, icon:'💡'},
        card: {label:'Карты', plural:'Карты колоды', array:deckCards, icon:'🃏'}
    };
    const schemas = {
        character: {reveal_rules:'',id:'char_new',name:'',nickname:'',movie_id:'',card_fx:'',card_shine:'',title_fx:'',title_style:'',card_style:'',person_link:'',person_image_position:50,person_image_position_x:50,person_image_zoom:100,person2_link:'',person2_from_chapter:'',person2_from_episode:'',person2_image_position:50,person2_image_position_x:50,person2_image_zoom:100,poster_link:'',nickname2:'',nickname2_from_chapter:'',nickname2_from_episode:'',nickname3:'',nickname3_from_chapter:'',nickname3_from_episode:'',status2:'',future_status:'',future_nickname:'',future_name:'',gallery:'',ts_fruit_article_id:'',ts_fruit_from_chapter:'',ts_fruit_from_episode:'',ts_ship:'',ts_ship_link:'',ts_ship_description:'',ts_flag:'',ts_flag_link:'',ts_flag_description:'',chapter:'',episode:'',description:'',filler:false,fruit_article_id:'',fruit2_article_id:'',arc:'',saga:'',arc_anime:'',saga_anime:'',connect:[],map_hide:[],ship:'',ship_link:'',ship_description:'',ship2:'',ship2_link:'',ship2_description:'',flag:'',flag_link:'',flag_description:'',ship_article_id:'',ship2_article_id:'',team_article_id:'',status:''},
        story: {id:'arc_new',movie_id:'',name:'',card_fx:'',card_shine:'',title_fx:'',title_style:'',card_style:'',image:'',image_position:50,image_position_x:50,image_zoom:100,strip_image:'',strip_position_x:'',strip_position:'',strip_zoom:'',chapters:'',episodes:'',ongoing:false,filler:false,movie:false,saga:'',description:'',key:'',characters:[],connect:[],map_hide:[]},
        reward: {reveal_rules:'',id:'reward_new',movie_id:'',card_fx:'',card_shine:'',title_fx:'',title_style:'',card_style:'',character_id:'',reward:0,ka:0,rank:'',rank_total:'',reward_image:'',filler:false,arc:'',saga:'',arc_anime:'',saga_anime:'',appearance_chapter:'',appearance_episode:'',connect:[]},
        fruit: {reveal_rules:'',id:'fruit_new',name2:'',name2_from_chapter:'',name2_from_episode:'',description2:'',type2:'',image2:'',movie_id:'',card_fx:'',card_shine:'',title_fx:'',title_style:'',card_style:'',name:'',appearance:'',episode:'',description:'',image:'',image_position:50,image_position_x:50,image_zoom:100,owner:'',type:'',filler:false,arc:'',saga:'',arc_anime:'',saga_anime:'',connect:[],map_hide:[]},
        useful: {reveal_rules:'',crew:'',team:'',gallery:'',id:'article_new',movie_id:'',card_fx:'',card_shine:'',title_fx:'',title_style:'',card_style:'',name:'',description:'',image:'',image_position:50,image_position_x:50,image_zoom:100,type:'',fruit_article_id:'',appearance_chapter:'',appearance_episode:'',arc:'',saga:'',arc_anime:'',saga_anime:'',connect:[],map_hide:[]},
        card: {id:'card_new',name:'',collection:'',arc:'',rarity:'common',chapter:'',episode:'',image:'',image_position:50,image_position_x:50,image_zoom:100,article_id:''}
    };
    try{window.__wkSchemaBlank={};Object.keys(schemas).forEach(t=>{const b=window.__wkSchemaBlank[t]={};Object.keys(schemas[t]).forEach(k=>{if(schemas[t][k]==='')b[k]=1;});});}catch(e){}
    // ===== Биография по аркам: поле at_<id арки> у каждого персонажа =====
    const WK_ARC_LIST=(()=>{try{return (Array.isArray(storyArcs)?storyArcs:[]).filter(a=>a&&a.id).map(a=>{const saga=String(a.saga||'').trim();const kind=(a.movie===true||saga==='Полнометражные фильмы')?'film':saga==='Обложки'?'cover':(a.filler===true)?'filler':'main';return {id:String(a.id),key:'at_'+a.id,name:String(a.name||'').trim(),kind,chs:a.chapters||'',eps:a.episodes||''};});}catch(e){return [];}})();
    WK_ARC_LIST.forEach(a=>{schemas.character[a.key]='';});
    schemas.character.arc_photos='';
    window.__wkArcList=WK_ARC_LIST;
    // Keep the same array identity: the older photo/biography widgets capture it.
    // The cloud may replace the story records after this script initially runs.
    function syncPhotoArcs1243(){
        const rows=allRecords('story');
        const live=rows.filter(a=>a&&rawValue(a,'id')&&!a.__wikiDraft).map(a=>{
            const id=String(rawValue(a,'id')),saga=String(rawValue(a,'saga')||'').trim();
            const yes=v=>v===true||v===1||String(v).toLowerCase()==='true';
            const kind=yes(rawValue(a,'movie'))||saga==='Полнометражные фильмы'?'film':saga==='Обложки'?'cover':yes(rawValue(a,'filler'))?'filler':'main';
            return {id,key:'at_'+id,name:String(rawValue(a,'name')||'').trim(),kind,chs:rawValue(a,'chapters')||'',eps:rawValue(a,'episodes')||''};
        });
        // Do not replace the list with a transient filtered/empty catalog.
        if(live.length){
            WK_ARC_LIST.splice(0,WK_ARC_LIST.length,...live);
            live.forEach(a=>{if(!(a.key in schemas.character)){schemas.character[a.key]='';if(window.__wkSchemaBlank?.character)window.__wkSchemaBlank.character[a.key]=1;}});
        }
    }
    function photoText1243(v){return Array.isArray(v)?JSON.stringify(v):fieldText(v);}
    window.__wkSyncPhotoArcs1243=syncPhotoArcs1243;
    /* Арка по номеру главы или серии: сначала основные арки, потом остальные. Возвращает id или '' */
    window.__wkArcAt=(ch,ep)=>{ch=Number(ch)||0;ep=Number(ep)||0;const has=(txt,n)=>{if(!n||!txt)return false;try{return (parseStoryRangeSegments(txt)||[]).some(r=>n>=r.start&&n<=r.end);}catch(e){return false;}};const order=['main','filler','film','cover'];for(const kind of order){for(const a of WK_ARC_LIST){if(a.kind!==kind)continue;if(has(a.chs,ch))return a.id;}}for(const kind of order){for(const a of WK_ARC_LIST){if(a.kind!==kind)continue;if(has(a.eps,ep))return a.id;}}return '';};
    window.__wkArcLabel=k=>{const a=WK_ARC_LIST.find(x=>x.key===k);return a?'Арка «'+a.name+'»':k;};
    const fieldLabels = {reveal_rules:'Пороги раскрытия (JSON)',name2:'Позднее название плода',name2_from_chapter:'Позднее название: глава',name2_from_episode:'Позднее название: эпизод',description2:'Позднее описание плода',type2:'Поздний тип плода',image2:'Позднее изображение плода',
        ship_article_id:'Корабль',ship2_article_id:'Второй корабль',team_article_id:'Команда или организация',crew:'Экипаж и должности',team:'Команда корабля',
        map_hide:'Скрыто на карте связей',strip_image:'Полоска в списке сюжета: своё фото (ссылка, необязательно)',strip_position_x:'Полоска: сдвиг по горизонтали, % (0–100, пусто — как у фото арки)',strip_position:'Полоска: сдвиг по вертикали, % (0–100)',strip_zoom:'Полоска: приближение, % (100–250)',collection:'Коллекция',rarity:'Редкость',article_id:'Статья (необязательно)',
        arc_photos:'Фото по аркам',id:'ID',name:'Название / имя',nickname:'Прозвище',person_link:'Фото первого появления (ссылка)',person_image_position:'Кадрирование фото в карточке',person_image_position_x:'Горизонтальное смещение фото в карточке',person_image_zoom:'Приближение фото в карточке',movie_id:'🎬 Из фильма',card_fx:'✨ Эффект при наклоне',card_shine:'💫 Постоянный эффект',title_fx:'🔤 Эффект шрифта',title_style:'🔤 Настройка шрифта заголовка',card_style:'🎛 Конструктор эффектов карточки',person2_link:'Второе фото (новый облик)',poster_link:'Фото для плаката награды',person2_from_chapter:'С какой главы (фото и «Таймскип»)',person2_from_episode:'С какого эпизода (фото и «Таймскип»)',timeskip_description:'Чем персонаж занят спустя два года',nickname2:'Новое прозвище',nickname2_from_chapter:'Прозвище 2 с главы',nickname2_from_episode:'Прозвище 2 с серии',nickname3:'Третье прозвище',nickname3_from_chapter:'Прозвище 3 с главы',nickname3_from_episode:'Прозвище 3 с серии',status2:'Статусы после таймскипа',future_status:'Будущие статусы',future_nickname:'Будущие прозвища (с главы или серии)',future_name:'Новые имена (с главы или серии)',gallery:'Дополнительные фото',ts_fruit_article_id:'Плод, который появится позже',ts_fruit_from_chapter:'Показать с главы (пусто — как таймскип)',ts_fruit_from_episode:'Показать с эпизода (пусто — как таймскип)',ts_ship:'Новый корабль',ts_ship_link:'Ссылка на новый корабль',ts_ship_description:'Описание нового корабля',ts_flag:'Новый флаг / команда',ts_flag_link:'Ссылка на новый флаг',ts_flag_description:'Описание нового флага',person2_image_position:'Кадрирование второго фото',person2_image_position_x:'Горизонталь второго фото, %',person2_image_zoom:'Приближение второго фото, %',chapter:'Глава появления',episode:'Эпизод появления',description:'Описание',fruit:'Дьявольский плод (старое поле)',fruit_link:'Ссылка на плод (старое поле)',fruit_article_id:'Дьявольский плод — статья из раздела «Плоды»',fruit2:'Второй плод (старое поле)',fruit2_link:'Ссылка на второй плод (старое поле)',fruit2_article_id:'Второй дьявольский плод — статья из раздела «Плоды»',arc:'Арка (манга)',saga:'Сага (манга)',connect:'Связанные ID (через запятую)',ship:'Корабль',ship_link:'Ссылка на корабль',ship_description:'Описание корабля',ship2:'Второй корабль',ship2_link:'Ссылка на второй корабль',ship2_description:'Описание второго корабля',flag:'Флаг',flag_link:'Ссылка на флаг',flag_description:'Описание флага',status:'Статус',characters:'ID персонажей (через запятую)',chapters:'Главы',episodes:'Эпизоды',ongoing:'Арка продолжается',filler:'Филлер / аниме-оригинал',movie:'Полнометражный фильм',character_id:'ID персонажа',reward:'Награда',ka:'КА',rank:'Место в топе',rank_total:'Всего в топе',reward_image:'Ссылка на изображение для карточки награды',appearance:'Глава появления',appearance_chapter:'Глава появления',appearance_episode:'Эпизод появления',image:'Ссылка на изображение',image_position:'Кадрирование фото в карточке',image_position_x:'Горизонтальное смещение фото',image_zoom:'Приближение фото',owner:'Владелец(ы)',type:'Тип',arc_anime:'Арка (аниме)',saga_anime:'Сага (аниме)'};
    window.__wikiFieldLabels = fieldLabels;
    const types = Object.keys(collections);
    let activeType = 'character';
    let editingId = null;
    let managerQuery = '';
    let lastSaveError = '';
    const ACCENT_KEY='onePieceWikiAccentSettingsV1';
    let accentSettings=(()=>{try{const portable=document.documentElement.getAttribute('data-wiki-portable-baked')==='true';const bundled=window.__wikiPortableAccentSettings;if(portable&&bundled&&typeof bundled==='object'&&!Array.isArray(bundled))return {...bundled};return JSON.parse(localStorage.getItem(ACCENT_KEY)||'{}')}catch(e){const bundled=window.__wikiPortableAccentSettings;return bundled&&typeof bundled==='object'?{...bundled}:{}}})();
    const REWARD_RANK_COLOR_KEY='onePieceWikiRewardRankColorsV1';
    const DEFAULT_REWARD_RANK_COLORS={first:'#d8b24f',second:'#aeb8c4',third:'#c58a5b',other:'#64748b'};
    let rewardRankColors=(()=>{
      const portable=document.documentElement.getAttribute('data-wiki-portable-baked')==='true';
      const normalize=value=>/^#[\da-f]{6}$/i.test(String(value||''))?String(value).toLowerCase():'';
      if(portable){
        const baked=window.__wikiPortableRewardRankColors;
        if(baked&&typeof baked==='object')return {...DEFAULT_REWARD_RANK_COLORS,...Object.fromEntries(Object.entries(baked).map(([k,v])=>[k,normalize(v)||DEFAULT_REWARD_RANK_COLORS[k]]))};
        const readVar=(name,fallback)=>{try{return normalize(getComputedStyle(document.documentElement).getPropertyValue(name).trim())||fallback}catch(e){return fallback}};
        return {first:readVar('--reward-rank-first',DEFAULT_REWARD_RANK_COLORS.first),second:readVar('--reward-rank-second',DEFAULT_REWARD_RANK_COLORS.second),third:readVar('--reward-rank-third',DEFAULT_REWARD_RANK_COLORS.third),other:readVar('--reward-rank-other',DEFAULT_REWARD_RANK_COLORS.other)};
      }
      try{return {...DEFAULT_REWARD_RANK_COLORS,...JSON.parse(localStorage.getItem(REWARD_RANK_COLOR_KEY)||'{}')}}catch(e){return {...DEFAULT_REWARD_RANK_COLORS}}
    })();
    let settingsMode=false;
    let managerSpoilerMode=false;
    let managerDiagnosticsMode=false;
    let managerAchievementsMode=false;
    let managerFilter='all';
    let managerSort='recent';
    const SPOILER_PROGRESS_KEY='onePieceWikiSpoilerProgressV1';
    function normalizeSpoilerProgress(value){
        const clean=v=>{const n=Number(String(v??'').trim().replace(/[^0-9]/g,''));return Number.isFinite(n)&&n>0?Math.floor(n):0;};
        return {chapter:clean(value?.chapter),episode:clean(value?.episode)};
    }
    let spoilerProgress=(()=>{try{return normalizeSpoilerProgress(JSON.parse(localStorage.getItem(SPOILER_PROGRESS_KEY)||'{}'));}catch(e){return {chapter:0,episode:0};}})();
    try{window.__wikiSpoilerProgress={chapter:spoilerProgress.chapter,episode:spoilerProgress.episode};}catch(e){}
    let hasLocalSpoilerProgress=(()=>{try{return !!localStorage.getItem(SPOILER_PROGRESS_KEY);}catch(e){return false;}})();
    let spoilerAuditMode=false;
    /* ===== Просмотр каталога «как участник на выбранной арке» (только админ и редактор) =====
       Действует только в разделах каталога (Персонажи, Сюжет, Награды, Плоды, Полезное).
       Каюта, колода и медали всегда считаются по реальному прогрессу из Каюты. */
    const VAS_KEY='onePieceWikiViewAsArcV1';
    let vasSel=null,vasActive=null,vasDirty=true,vasLen=-1,vasScope='characters';
    try{const v=JSON.parse(localStorage.getItem(VAS_KEY)||'null');if(v&&v.arc)vasSel={arc:String(v.arc),pos:v.pos==='start'?'start':'end'};}catch(e){}
    try{vasScope=(document.body&&document.body.dataset.activeTab)||new URLSearchParams(location.search).get('tab')||'characters';}catch(e){}
    const vasRole=()=>{try{const s=JSON.parse(localStorage.getItem('wkCloudSessionV1')||'null');return !!(s&&(s.role==='admin'||s.role==='editor'));}catch(e){return false;}};
    const vasRange=v=>{let lo=0,hi=0;try{parseStoryRangeSegments(v).forEach(r=>{if(r.start>0&&(!lo||r.start<lo))lo=r.start;if(r.end>hi)hi=r.end;});}catch(e){}return {lo,hi};};
    const vasIsTrue=v=>v===true||v===1||String(v).toLowerCase()==='true';
    const vasArcRec=id=>storyArcs.find(x=>String(rawValue(x,'id'))===String(id));
    let vasCache=null;
    function vasCompute(){
        if(!vasSel||vasScope==='favorites'||!vasRole())return null;
        const key=vasSel.arc+'|'+vasSel.pos,a=vasArcRec(vasSel.arc);
        /* некоторые отрисовки временно убирают скрытые арки из списка: тогда берём последнее найденное значение */
        if(!a)return vasCache&&vasCache.k===key?vasCache.v:null;
        const c=vasRange(rawValue(a,'chapters')),e=vasRange(rawValue(a,'episodes'));
        const o=vasSel.pos==='start'?{chapter:c.lo,episode:e.lo}:{chapter:c.hi,episode:e.hi};
        const r=(o.chapter||o.episode)?o:null;vasCache={k:key,v:r};return r;
    }
    const vasSame=(a,b)=>(!a&&!b)||!!(a&&b&&a.chapter===b.chapter&&a.episode===b.episode);
    function vasReeval(refresh){
        const prev=vasActive;vasDirty=false;vasLen=storyArcs.length;vasActive=vasCompute();
        try{window.__wikiVasToken=vasActive?vasActive.chapter+'/'+vasActive.episode:'';}catch(e){}
        if(vasSame(prev,vasActive))return false;
        try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(e){}
        try{window.__wkAchCountReset&&window.__wkAchCountReset();}catch(e){}
        if(refresh){try{refreshWiki();}catch(e){}}
        return true;
    }
    let wkHistoricalMoment1560=null, wkExamMoment1561=null;
    window.__wkWithExamScope1561=function(id,fn){
        const a=storyArcs.find(x=>String(x.id)===String(id));
        if(!a||typeof fn!=='function'||!window.__wkStoryTextOpen1560?.(a))return false;
        const en=wkArcEnd(a.id),actual=curSP(),audit=spoilerAuditMode,old=wkHistoricalMoment1560,prev=wkExamMoment1561;
        if(!en.ch&&!en.ep)return false;
        const hist={chapter:audit?en.ch:Math.min(Number(actual.chapter)||0,en.ch),episode:audit?en.ep:Math.min(Number(actual.episode)||0,en.ep)};
        if(!hist.chapter&&!hist.episode)return false;
        wkExamMoment1561={actual,audit};wkHistoricalMoment1560=hist;spoilerAuditMode=false;
        try{return fn();}finally{wkHistoricalMoment1560=old;spoilerAuditMode=audit;wkExamMoment1561=prev;}
    };
    const curSP=()=>{if(wkHistoricalMoment1560)return wkHistoricalMoment1560;if(vasDirty||(!vasActive&&vasSel&&vasLen!==storyArcs.length))vasReeval(false);return vasActive||spoilerProgress;};
    function vasArcList(){
        const out=[];
        storyArcs.forEach(a=>{
            if(vasIsTrue(rawValue(a,'movie'))||String(rawValue(a,'saga')||'').trim()==='Обложки')return;
            const c=vasRange(rawValue(a,'chapters')),e=vasRange(rawValue(a,'episodes'));
            if(!c.hi&&!e.hi)return;
            out.push({id:String(rawValue(a,'id')),name:String(rawValue(a,'name')||rawValue(a,'id')),saga:String(rawValue(a,'saga')||'').trim(),ch:c,ep:e,filler:vasIsTrue(rawValue(a,'filler'))});
        });
        return out;
    }
    const vasEvent=()=>{try{window.dispatchEvent(new CustomEvent('wiki:view-as-changed'));}catch(e){}};
    window.__wikiViewAs={
        allowed:()=>vasRole(),
        scope:()=>vasScope,
        arcs:vasArcList,
        get:()=>vasSel?{arc:vasSel.arc,pos:vasSel.pos}:null,
        active:()=>{curSP();if(!vasActive||!vasSel)return null;const a=vasArcRec(vasSel.arc);return {arc:vasSel.arc,pos:vasSel.pos,name:a?String(rawValue(a,'name')||vasSel.arc):vasSel.arc,chapter:vasActive.chapter,episode:vasActive.episode};},
        set:(arc,pos)=>{
            if(!vasRole())return false;
            try{if(!arc&&vasSel)console.warn('[view-as] сброс выбора арки',new Error().stack);}catch(e){}
            vasSel=arc?{arc:String(arc),pos:pos==='start'?'start':'end'}:null;
            if(vasSel&&spoilerAuditMode){spoilerAuditMode=false;window.__wikiAchievementPreviewMode=false;try{document.dispatchEvent(new CustomEvent('wiki:spoiler-audit-mode-changed',{detail:{enabled:false}}));}catch(e){}}
            try{if(vasSel)localStorage.setItem(VAS_KEY,JSON.stringify(vasSel));else localStorage.removeItem(VAS_KEY);}catch(e){}
            vasDirty=true;vasReeval(true);vasEvent();return true;
        }
    };
    if(typeof window.switchTab==='function'&&!window.switchTab.__wkVas){
        const baseSwitchTab=window.switchTab;
        window.switchTab=function(tabName){
            vasScope=String(tabName||'');vasDirty=true;
            const before=vasActive,wasOn=!!vasActive;
            const next=vasCompute();const flip=!vasSame(before,next);
            if(flip){vasReeval(false);}
            let r;try{r=baseSwitchTab.apply(this,arguments);}finally{}
            if(flip){try{refreshWiki();}catch(e){}}
            if(vasSel||wasOn)vasEvent();
            return r;
        };
        window.switchTab.__wkVas=1;
    }
    ['wiki:cloud-ready'].forEach(ev=>window.addEventListener(ev,()=>{vasDirty=true;if(vasReeval(true)||vasSel)vasEvent();}));

    function rawValue(obj,key){
        if(obj && obj.__wikiRaw && Object.prototype.hasOwnProperty.call(obj.__wikiRaw,key)) return obj.__wikiRaw[key];
        return obj ? obj[key] : '';
    }
    function numericThreshold(value, useLast=false){
        const matches=String(value??'').split('(')[0].match(/\d+/g);
        if(!matches||!matches.length)return 0;
        const n=Number(useLast?matches[matches.length-1]:matches[0]);
        return Number.isFinite(n)&&n>0?n:0;
    }
    /* v1571: correct a known legacy bounty without changing cloud documents or the import package. */
    function wkDoflamingoCorrection1571(record){
        return String(rawValue(record,'id'))==='reward_043'&&String(rawValue(record,'character_id'))==='char_doflamingo'&&Number(rawValue(record,'reward'))===340000000&&[234,700].includes(numericThreshold(rawValue(record,'appearance_chapter')))&&[151,629].includes(numericThreshold(rawValue(record,'appearance_episode')))&&(numericThreshold(rawValue(record,'appearance_chapter'))===700||numericThreshold(rawValue(record,'appearance_episode'))===629);
    }
    // v1574: one membership timeline per character, never per bounty ID or amount.
    const WK_WARLORD_END1574=Object.freeze([956,957]);
    const WK_WARLORD1574=Object.freeze({
        char_mihawk:[69,31], char_crocodile:[126,76,211,127],
        char_doflamingo:[234,151,792,735], char_kuma:[234,151],
        char_moria:[455,349,581,490], char_hancock:[516,411],
        char_jinbe:[528,430,557,466], char_teach:[474,369,576,485],
        char_law:[659,584,713,643], char_buggy:[700,629], char_weevil:[802,751],
        // Hanafuda is already a former member when revealed in the main narrative.
        char_hanafuda:[0,0]
    });
    const wkWarlordToken1574=x=>/^(?:шичибукай|шичибукайи|шичибукаи|ситибукай|ситибукаи|ситибукайи)$/i.test(String(x||'').trim());
    const wkStatusToken1574=x=>wkWarlordToken1574(x)?'шичибукай':String(x).toLocaleLowerCase('ru');
    function wkStatusReached1574(ch,ep){
        if(spoilerAuditMode&&!vasActive&&!wkHistoricalMoment1560)return !!(Number(ch)||Number(ep));
        const sp=curSP();return !!((Number(ch)>0&&sp.chapter>=Number(ch))||(Number(ep)>0&&sp.episode>=Number(ep)));
    }
    function wkResolveWarlord1574(raw,list,events){
        const row=WK_WARLORD1574[String(raw.id||'')];
        let active=list.some(wkWarlordToken1574);
        if(row){
            active=wkStatusReached1574(row[0],row[1])&&!(row[2]&&wkStatusReached1574(row[2],row[3]));
            // Canonical entry/exit bound the interval. Explicit editor changes inside it still work.
            if(active)for(const f of events){
                const ch=numericThreshold(f.ch),ep=numericThreshold(f.ep);
                if(!((ch&&ch>=row[0])||(ep&&ep>=row[1])))continue;
                if(splitStatus(f.rm).some(wkWarlordToken1574))active=false;
                if(splitStatus(f.s).some(wkWarlordToken1574))active=true;
            }
        }
        if(wkStatusReached1574(...WK_WARLORD_END1574))active=false;
        if(!active)return list.filter(x=>!wkWarlordToken1574(x));
        const i=list.findIndex(wkWarlordToken1574);
        if(i>=0)return list.filter((x,j)=>!wkWarlordToken1574(x)||j===i).map(x=>wkWarlordToken1574(x)?'Шичибукай':x);
        // Keep the original primary label if it was the first base status.
        return wkWarlordToken1574(splitStatus(raw.status)[0])?['Шичибукай',...list]:[...list,'Шичибукай'];
    }
    function wkRewardFrozen1574(item){
        if(!item||!isPublicLinkedRecordVisible(item,'reward'))return false;
        const c=characterMap[String(rawValue(item,'character_id')||'')];
        return !!(c&&isPublicLinkedRecordVisible(c,'character')&&splitStatus(c.status).some(wkWarlordToken1574));
    }
    window.__wkRewardFrozen1574=wkRewardFrozen1574;
    window.__wkRewardFrozen1571=wkRewardFrozen1574; // compatible with older poster renderer
    window.__wkWarlordTimeline1574=id=>{const row=WK_WARLORD1574[String(id)];return row?{entry:row.slice(0,2),exit:row.length>2?row.slice(2,4):WK_WARLORD_END1574.slice()}:null;};
    function recordReleaseTargets(type,record){
        if(!record)return {chapter:0,episode:0};
        if(type==='character') return {chapter:numericThreshold(rawValue(record,'chapter')),episode:numericThreshold(rawValue(record,'episode'))};
        if(type==='story') return {chapter:numericThreshold(rawValue(record,'chapters')),episode:numericThreshold(rawValue(record,'episodes'))};
        if(type==='fruit') return {chapter:numericThreshold(rawValue(record,'appearance')),episode:numericThreshold(rawValue(record,'episode'))};
        if(type==='reward'&&wkDoflamingoCorrection1571(record)) return {chapter:234,episode:151};
        if(type==='reward'||type==='useful') return {chapter:numericThreshold(rawValue(record,'appearance_chapter')),episode:numericThreshold(rawValue(record,'appearance_episode'))};
        if(type==='card') return {chapter:numericThreshold(rawValue(record,'chapter')),episode:numericThreshold(rawValue(record,'episode'))};
        return {chapter:0,episode:0};
    }
    function recordThresholdReached(record,type){
        const target=recordReleaseTargets(type||record?.__wikiType,record);
        return !!((target.chapter>0&&curSP().chapter>=target.chapter)||(target.episode>0&&curSP().episode>=target.episode));
    }
    function watchedFilmIdsForSpoilers(){
        try{
            const stored=localStorage.getItem('onePieceWikiFilmProgressV1');
            if(stored!==null){const parsed=JSON.parse(stored);if(Array.isArray(parsed))return new Set(parsed.map(String));}
        }catch(e){}
        try{if(Array.isArray(window.__wikiFilmProgress))return new Set(window.__wikiFilmProgress.map(String));}catch(e){}
        try{
            const backup=window.__wikiBackupRO?window.__wikiBackupRO():{};
            if(Array.isArray(backup.filmProgress))return new Set(backup.filmProgress.map(String));
        }catch(e){}
        return new Set();
    }
    const FILM_ID_BY_CHARACTER_ID=Object.freeze({
        char_woonan:'film_one_piece_2000',char_el_drago:'film_one_piece_2000',
        char_bearking:'film_clockwork_island_2001',
        char_count_butler:'film_chopper_kingdom_2002',char_general_hotdog:'film_chopper_kingdom_2002',
        char_gasparde:'film_dead_end_2003',char_needless:'film_dead_end_2003',char_shuraiya:'film_dead_end_2003',
        char_saga:'film_cursed_sword_2004',char_maya:'film_cursed_sword_2004',
        char_baron_omatsuri:'film_baron_omatsuri_2005',char_lily_carnation:'film_baron_omatsuri_2005',
        char_ratchet:'film_karakuri_castle_2006',char_general_maki:'film_karakuri_castle_2006',
        char_mushuru:'film_chopper_plus_2008'
    });
    function characterMovieId(record,type){
        const t0=type||record?.__wikiType;
        const recordId=String(rawValue(record,'id')||'').trim();
        if(t0==='character')return String(rawValue(record,'movie_id')||FILM_ID_BY_CHARACTER_ID[recordId]||'').trim();
        const own=String(rawValue(record,'movie_id')||'').trim();
        if(own)return own;
        // награда и плод наследуют фильм своего персонажа/владельца
        try{
            let cid='';
            if(t0==='reward')cid=String(rawValue(record,'character_id')||'').trim();
            else if(t0==='fruit')cid=String(rawValue(record,'owner')||'').split(/[,;]/)[0].trim();
            if(cid&&typeof allRecords==='function'){const ch=charByIdMemo(cid);if(ch)return String(rawValue(ch,'movie_id')||FILM_ID_BY_CHARACTER_ID[cid]||'').trim();}
        }catch(e){}
        return '';
    }
    // Индекс персонажей и результаты проверки спойлеров живут 300 мс (сбрасываются при сохранении).
    let charIdxMemo=null,charIdxAt=0,spoilerMemo=new WeakMap(),spoilerMemoAt=0,spoilerMemoLive=0;
    window.__wikiSpoilerMemoClear=()=>{charIdxMemo=null;spoilerMemo=new WeakMap();spoilerMemoAt=0;spoilerMemoLive=0;};
    function charByIdMemo(cid){
        const now=Date.now();
        if(!charIdxMemo){charIdxMemo=new Map();charIdxAt=now;{const mm=charIdxMemo;setTimeout(()=>{if(charIdxMemo===mm)charIdxMemo=null;},300);}allRecords('character').forEach(c=>{const k=String(rawValue(c,'id'));if(!charIdxMemo.has(k))charIdxMemo.set(k,c);});}
        return charIdxMemo.get(cid)||null;
    }
    function isFilmWatchedForSpoilers(movieId){
        const id=String(movieId||'').trim();
        return !!id&&watchedFilmIdsForSpoilers().has(id);
    }
    function isRecordSpoilerActive(record,type){
        if(wkExamMoment1561&&(type||record?.__wikiType)==='story'){
            const old=wkHistoricalMoment1560,audit=spoilerAuditMode;wkHistoricalMoment1560=wkExamMoment1561.actual;spoilerAuditMode=wkExamMoment1561.audit;
            try{if(!record||spoilerAuditMode)return false;if(record.__wikiDraft===true||String(record.__wikiDraft).toLowerCase()==='true')return true;return isRecordSpoilerActiveRaw(record,'story');}finally{wkHistoricalMoment1560=old;spoilerAuditMode=audit;}
        }
        if(!record||spoilerAuditMode)return false;
        if(record.__wikiDraft===true||String(record.__wikiDraft).toLowerCase()==='true')return true;
        if(wkExamMoment1561&&(type||record.__wikiType)==='fruit'&&(wkPolicy1555(record.__wikiRaw||record).nonFruit||/^(?:Неизвестная способность|Неизвестный плод)$/i.test(String(record.name||'').trim())))return true;
        const now=Date.now();if(!spoilerMemoLive||now<spoilerMemoAt||now-spoilerMemoAt>=300){spoilerMemo=new WeakMap();spoilerMemoAt=now;spoilerMemoLive=1;}
        const sp=curSP();const mk=(type||'')+'|'+sp.chapter+'|'+sp.episode;let hit=spoilerMemo.get(record);if((type||record.__wikiType)==='reward'||characterMovieId(record,type))return isRecordSpoilerActiveRaw(record,type);
        if(hit&&hit.t===mk)return hit.v;
        const v=isRecordSpoilerActiveRaw(record,type);
        spoilerMemo.set(record,{t:mk,v});return v;
    }
    function isRecordSpoilerActiveRaw(record,type){
        const recordType=type||record.__wikiType;
        const movieId=characterMovieId(record,recordType);
        if(movieId&&!isFilmWatchedForSpoilers(movieId))return true;
        const fillerValue=rawValue(record,'filler');
        const isFillerCharacter=recordType==='character' && (fillerValue===true||fillerValue===1||String(fillerValue).trim().toLowerCase()==='true');
        const hasEpisodeThreshold=isFillerCharacter && numericThreshold(rawValue(record,'episode'))>0;
        const target=recordReleaseTargets(recordType,record);
        if(recordType==='reward'){
            const owner=charByIdMemo(String(rawValue(record,'character_id')||''));
            if(!owner||owner.__wikiDraft||isRecordSpoilerActiveRaw(owner,'character'))return true;
            if(!wkLinkOpen1555(rawValue(record,'character_id'),rawValue(record,'id')))return true;
            if(!target.chapter&&!target.episode&&!movieId)return true;
        }
        if(!target.chapter&&!target.episode)return false;
        return !recordThresholdReached(record,recordType);
    }
    function hasCurrentlyHiddenSpoilerContent(record,type){
        if(!record||spoilerAuditMode)return false;
        return isRecordSpoilerActive(record,type);
    }
    function spoilerStatusForRecord(record,type){
        const movieId=characterMovieId(record,type);
        const movieUnwatched=!!movieId&&!isFilmWatchedForSpoilers(movieId);
        if(!hasSpoilerFlags(record,type))return 'Без порога · видна всем';
        if(spoilerAuditMode)return 'Показана в режиме проверки';
        if(movieUnwatched)return 'Скрыта · фильм не просмотрен';
        if(recordThresholdReached(record,type))return 'Открыта по текущему прогрессу';
        const targets=recordReleaseTargets(type,record);
        if(!targets.chapter&&!targets.episode)return 'Скрыта · не задан порог';
        return 'Скрыта до нужной главы или эпизода';
    }
    function cleanRecord(obj){
        const out={};
        Object.keys(obj||{}).forEach(k=>{
            if(k==='__wikiRaw') out[k]=obj[k];
            else if(k==='__wikiSpoiler'||k==='__wikiFieldSpoilers') out[k]=obj[k];
            else out[k]=rawValue(obj,k);
        });
        if(!out.__wikiSpoiler) out.__wikiSpoiler=false;
        if(!Array.isArray(out.__wikiFieldSpoilers)) out.__wikiFieldSpoilers=[];
        return out;
    }
    // Старые данные о плодах из Excel больше не храним: плоды привязаны статьями.
    const LEGACY_EXCEL_KEYS=['fruit','fruit_link','fruit2','fruit2_link'];
    // пустое поле, у которого в схеме и так пустое значение по умолчанию (и пустые at_*), в копию не пишем —
    // при загрузке normalizeRecord подставляет его обратно. Копия статей становится почти вдвое меньше.
    function serializeRecord(obj,type){
        const out={},sch=(typeof type==='string'&&schemas[type])||null;
        Object.keys(obj||{}).forEach(k=>{
            if(k==='__wikiRaw'||LEGACY_EXCEL_KEYS.includes(k)) return;
            const v=rawValue(obj,k);
            if(v===''&&(k.indexOf('at_')===0||(sch&&sch[k]===''))) return;
            out[k]=v;
        });
        out.__wikiSpoiler=!!obj.__wikiSpoiler;
        if(obj.__wikiCreatedAt) out.__wikiCreatedAt=obj.__wikiCreatedAt;
        out.__wikiFieldSpoilers=Array.isArray(obj.__wikiFieldSpoilers)?obj.__wikiFieldSpoilers:[];
        return out;
    }
    const ALT_PHOTO_DEFAULT={chapter:598,episode:517};
    const tsFilled=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
    const tsNum=(v,d)=>(v===''||v==null)?d:v;
    function altPhotoTargets(raw){
        let ch=numericThreshold(raw&&raw.person2_from_chapter),ep=numericThreshold(raw&&raw.person2_from_episode);
        if(!ch&&!ep){ch=ALT_PHOTO_DEFAULT.chapter;ep=ALT_PHOTO_DEFAULT.episode;}
        return {chapter:ch,episode:ep};
    }
    function tsReached(raw){
        if(!raw)return false;
        if(spoilerAuditMode)return true;
        const t=altPhotoTargets(raw);
        return !!((t.chapter&&curSP().chapter>=t.chapter)||(t.episode&&curSP().episode>=t.episode));
    }
    // Поздний плод: свои порог главы/эпизода; если пусто — как у таймскипа.
    function fruitReached(raw){
        if(!raw)return false;
        if(spoilerAuditMode)return true;
        const c=numericThreshold(raw.ts_fruit_from_chapter),e=numericThreshold(raw.ts_fruit_from_episode);
        if(!c&&!e)return tsReached(raw);
        return !!((c&&curSP().chapter>=c)||(e&&curSP().episode>=e));
    }
    function altPhotoActive(raw){return !!(raw&&tsFilled(raw.person2_link)&&tsReached(raw));}
    // Что подменяется после таймскипа (возвращает undefined — оставить старое значение).
    const tsShip=(raw,k)=>({ship:raw.ts_ship,ship_link:raw.ts_ship_link,ship_description:raw.ts_ship_description})[k];
    const TS_SWAP={
        person_link:raw=>tsFilled(raw.person2_link)?raw.person2_link:undefined,
        person_image_position:raw=>tsFilled(raw.person2_link)?tsNum(raw.person2_image_position,50):undefined,
        person_image_position_x:raw=>tsFilled(raw.person2_link)?tsNum(raw.person2_image_position_x,50):undefined,
        person_image_zoom:raw=>tsFilled(raw.person2_link)?tsNum(raw.person2_image_zoom,100):undefined,
        status:raw=>tsFilled(raw.status2)?raw.status2:undefined,
        fruit_article_id:raw=>tsFilled(raw.ts_fruit_article_id)&&!tsFilled(raw.fruit_article_id)?raw.ts_fruit_article_id:undefined,
        fruit2_article_id:raw=>tsFilled(raw.ts_fruit_article_id)&&tsFilled(raw.fruit_article_id)&&!tsFilled(raw.fruit2_article_id)&&raw.ts_fruit_article_id!==raw.fruit_article_id?raw.ts_fruit_article_id:undefined,
        ship:raw=>tsFilled(raw.ts_ship)&&!tsFilled(raw.ship)?raw.ts_ship:undefined,
        ship_link:raw=>tsFilled(raw.ts_ship)&&!tsFilled(raw.ship)?raw.ts_ship_link:undefined,
        ship_description:raw=>tsFilled(raw.ts_ship)&&!tsFilled(raw.ship)?raw.ts_ship_description:undefined,
        ship2:raw=>tsFilled(raw.ts_ship)&&tsFilled(raw.ship)&&!tsFilled(raw.ship2)?raw.ts_ship:undefined,
        ship2_link:raw=>tsFilled(raw.ts_ship)&&tsFilled(raw.ship)&&!tsFilled(raw.ship2)?raw.ts_ship_link:undefined,
        ship2_description:raw=>tsFilled(raw.ts_ship)&&tsFilled(raw.ship)&&!tsFilled(raw.ship2)?raw.ts_ship_description:undefined,
        flag:raw=>tsFilled(raw.ts_flag)?raw.ts_flag:undefined,
        flag_link:raw=>tsFilled(raw.ts_flag)?raw.ts_flag_link:undefined,
        flag_description:raw=>tsFilled(raw.ts_flag)?raw.ts_flag_description:undefined
    };
    // Корабль и команда персонажа — из статей «Полезного» (ship_article_id, ship2_article_id, team_article_id).
    const wkUsefulById=id=>{id=String(id||'').trim();if(!id)return null;const arr=(typeof usefulArticles!=='undefined'&&Array.isArray(usefulArticles))?usefulArticles:[];for(let i=0;i<arr.length;i++){if(String(arr[i]&&arr[i].id)===id)return arr[i];}return null;};
    const wkFromArticle=(idKey,field)=>raw=>{const id=wkRevealValue1555(raw,idKey,idKey==='team_article_id'?wkVisibleTeam(raw):(idKey==='ship_article_id'||idKey==='ship2_article_id')?wkVisibleShip(raw,idKey):raw[idKey]);const a=wkUsefulById(id);if(!a||(!spoilerAuditMode&&!wkTargetOpen1560(raw,String(id)))||!wkLinkOpen1555(raw,id))return '';const v=field==='name'?a.name:field==='image'?a.image:a.description;return v===undefined||v===null?'':String(v);};
    const WK_DERIVE={
        ship:wkFromArticle('ship_article_id','name'),ship_link:wkFromArticle('ship_article_id','image'),ship_description:wkFromArticle('ship_article_id','description'),
        ship2:wkFromArticle('ship2_article_id','name'),ship2_link:wkFromArticle('ship2_article_id','image'),ship2_description:wkFromArticle('ship2_article_id','description'),
        flag:wkFromArticle('team_article_id','name'),flag_link:wkFromArticle('team_article_id','image'),flag_description:wkFromArticle('team_article_id','description')
    };
    window.__wkUsefulById=wkUsefulById;
    
    // описание арки открывается, когда читатель прошёл арку целиком (по последней главе/серии диапазона), а не с её начала
    function wkArcEnd(id){const ar=(typeof storyArcs!=='undefined'&&Array.isArray(storyArcs))?storyArcs.find(x=>x&&x.id===id):null;if(!ar)return {ch:0,ep:0,open:false};const mx=v=>{const m=String(v||'').match(/\d+/g);return m?Math.max.apply(null,m.map(Number)):0;};return {ch:mx(ar.chapters),ep:mx(ar.episodes),open:ar.ongoing===true||ar.ongoing==='true'||ar.ongoing===1};}
    /* Биография арки состоит из абзацев (через пустую строку). Абзац может начинаться с метки [[ch=1164 ep=1160]]:
       он открывается, когда достигнута глава ИЛИ серия. Абзац без метки открывается вместе с аркой (когда она пройдена).
       Читатель видит открытые абзацы одним блоком. */
    function wkBioParts(t){const out=[];String(t==null?'':t).split(/\n[ \t]*\n+/).forEach(p=>{p=p.trim();if(!p)return;let ch=0,ep=0;const m=p.match(/^\[\[([^\]]*)\]\]\s*/);if(m){const c=m[1].match(/ch\s*=\s*(\d+)/i),e=m[1].match(/ep\s*=\s*(\d+)/i);ch=c?Number(c[1]):0;ep=e?Number(e[1]):0;p=p.slice(m[0].length).trim();}if(p)out.push({ch,ep,t:p});});return out;}
    window.__wkBioParse=wkBioParts;
    function wkArcsOf(raw,all){
        if(!raw)return [];
        const out=[],free=all||spoilerAuditMode;
        WK_ARC_LIST.forEach(a=>{
            const t=String(raw[a.key]==null?'':raw[a.key]).trim();if(!t)return;
            const parts=wkBioParts(t);if(!parts.length)return;
            const en=wkArcEnd(a.id),arcOk=free||wkReachedAt(en.ch,en.ep);
            const vis=parts.filter(p=>free?true:((p.ch||p.ep)?wkReachedAt(p.ch,p.ep):arcOk));
            if(vis.length)out.push({id:a.id,name:a.name,kind:a.kind,text:vis.map(p=>p.t).join('\n\n')});
        });
        return out;
    }
    /* ---------- Фото по аркам: на карточке и в наградах — самое свежее из уже открытых ---------- */
    const WK_PH_KEYS={person_link:'u',person_image_position:'y',person_image_position_x:'x',person_image_zoom:'z',card_fx:'fx',card_shine:'amb',card_style:'cs'};
    /* v588: личный выбор обличия. Выбранное фото из «Фото по аркам» становится основным у этого пользователя (если оно уже открыто по прогрессу) */
    const WK_PICK_KEY='wkPhPickV1';
    function wkPhPicks(){try{return JSON.parse(localStorage.getItem(WK_PICK_KEY)||'{}')||{};}catch(e){return {};}}
    // v1781: dated Elder portraits may precede their identity; never expose an undated fallback.
    function wkElderEarlyPhoto1781(raw){
        if(!raw||!['char_saturn','char_mars','char_warcury','char_nusjuro','char_jupeter'].includes(String(raw.id)))return false;
        const p=wkPolicy1555(raw),hidden=raw.__wikiFieldSpoilers||[];
        return !spoilerAuditMode&&!(p.holdFields||[]).includes('person_link')&&!(p.holdFields||[]).includes('arc_photos')&&!hidden.includes('person_link')&&!hidden.includes('arc_photos')&&!wkRevealValue1555(raw,'person_link',true);
    }
    function wkLatestArcPhoto(raw,ignorePick){
        if(!raw)return null;const early=wkElderEarlyPhoto1781(raw);if(!early&&!wkRevealValue1555(raw,'person_link',true))return null;let l=raw.arc_photos;if(!l)return null;
        const pk=ignorePick?'':String(wkPhPicks()[raw.id]||''),picked0={v:null};
        if(typeof l==='string'){try{l=JSON.parse(l);}catch(e){return null;}}
        if(!Array.isArray(l))return null;
        let best=null,bs=-1;
        l.forEach(x=>{
            const u=String(x&&x.u||'').trim();if(!x||!x.arc||!/^(https?:\/\/|data:image\/)/i.test(u))return;
            const tch=numericThreshold(x.ch),tep=numericThreshold(x.ep);let sc;
            if(early&&!(tch||tep))return;
            if(tch||tep){if(!wkReachedAt(tch,tep))return;sc=tch||tep*0.7;}
            else{const st=wkArcEnd(String(x.arc));if(!(st.ch||st.ep)||!wkReachedAt(st.ch,st.ep))return;sc=st.ch||(st.ep?st.ep*0.7:0);}
            const it={arc:String(x.arc),u:u,y:x.y==null||x.y===''?'50':String(x.y),x:x.x==null||x.x===''?'50':String(x.x),z:x.z==null||x.z===''?'100':String(x.z),fx:String(x.fx||''),amb:String(x.amb||''),cs:String(x.cs||''),hc:String(x.hc||'')};
            if(sc>=bs){bs=sc;best=it;}
            if(pk&&u===pk)picked0.v=it;
        });
        return picked0.v||best;
    }
    // Идущая арка (Эльбаф) открывается, когда читатель дошёл до нынешнего максимума её диапазона; временное правило
    window.__wikiPhotoOpen=function(x){if(!x||!x.arc)return false;const tch=numericThreshold(x.ch),tep=numericThreshold(x.ep);if(tch||tep)return wkReachedAt(tch,tep);const e=wkArcEnd(String(x.arc));return !!(e.ch||e.ep)&&wkReachedAt(e.ch,e.ep);};
    window.__wikiArcDone=function(id){const e=wkArcEnd(String(id));return wkReachedAt(e.ch,e.ep);};
    window.__wikiLatestArcPhoto=function(rec,ignorePick){return wkLatestArcPhoto(rec&&(rec.__wikiRaw||rec),ignorePick);};
    window.__wikiPhotoPicked=function(id){return String(wkPhPicks()[id]||'');};
    window.__wikiPhotoPick=function(id,url){
        const m=wkPhPicks();if(url)m[id]=String(url);else delete m[id];
        try{localStorage.setItem(WK_PICK_KEY,JSON.stringify(m));}catch(e){}
        try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(e){}
        try{refreshWiki();}catch(e){}
        try{window.dispatchEvent(new Event('wk-deck-changed'));}catch(e){}
    };
    window.__wikiCharacterArcs=function(rec){const raw=rec&&(rec.__wikiRaw||rec);return wkArcsOf(raw,false);};
    WK_DERIVE.description=raw=>{const l=wkArcsOf(raw,false);return l.length?l[0].text:'';};
    /* ---------- Спойлер-пороги связей ----------
       Экипаж: «char_id — должность @глава/серия», должность может меняться: «роль1 | роль2 @гл/сер».
       Пока порог не достигнут, строки нет в экипаже, у персонажа не видно эту команду/корабль, а на карте — связь.
       Плод, привязанный через «Таймскип» с собственным порогом, до порога не показывает владельца ни в статье плода, ни в связях. */
    function wkReachedAt(ch,ep){ch=numericThreshold(ch);ep=numericThreshold(ep);if(!ch&&!ep)return true;if(spoilerAuditMode)return true;return !!((ch&&curSP().chapter>=ch)||(ep&&curSP().episode>=ep));}
    const WK_TH=/\s*@\s*(\d+)(?:\s*\/\s*(\d+))?\s*$/;
    const wkCrewCache=new Map();
    function wkCrewRaw(text){
        text=String(text||'');if(wkCrewCache.has(text))return wkCrewCache.get(text);
        const out=text.split(/\n+/).map(line=>{
            line=line.trim();if(!line)return null;
            let id='',name='',spec='';
            const m=line.match(/^(char_[A-Za-z0-9_\-]+)\s*([\s\S]*)$/);
            if(m){id=m[1];spec=m[2].replace(/^(?:[—–:]|-(?=\s))\s*/,'');}
            else{const p=line.split(/\s+[—–-]\s+|\s*[—–]\s*|:\s+/);name=(p.shift()||'').trim();spec=p.join(' — ').trim();
                if(!spec){const t=name.match(WK_TH);if(t){spec=name.slice(t.index);name=name.slice(0,t.index).trim();}}}
            if(!id&&!name)return null;
            const segs=(spec?spec.split(/\s*\|\s*/):['']).map(seg=>{const t=seg.match(WK_TH);return {role:(t?seg.slice(0,t.index):seg).trim(),ch:t?Number(t[1]):0,ep:t&&t[2]?Number(t[2]):0};});
            return {id,name,segs};
        }).filter(Boolean);
        if(text.length<=32768){wkCrewCache.set(text,out);if(wkCrewCache.size>400)wkCrewCache.clear();}
        return out;
    }
    function wkLineView(l){let role=null;l.segs.forEach(sg=>{if(wkReachedAt(sg.ch,sg.ep))role=sg.role;});return {id:l.id,name:l.name,role:role==null?'':role,open:role!=null};}
    window.__wkCrewParse=function(text){return wkCrewRaw(text).map(wkLineView);};
    let wkGuard=0;
    const wkSafe=fn=>raw=>{if(wkGuard||!raw)return undefined;wkGuard++;try{return fn(raw);}catch(e){return undefined;}finally{wkGuard--;}};
    function wkLocked(rec,type){try{return isRecordSpoilerActive(rec,type);}catch(e){return false;}}
    // 'open' — связь видна, 'hidden' — ещё рано, 'none' — человека нет в экипаже
    function wkMember(cid,art){
        if(!art)return 'none';
        if(!wkLinkOpen1555(cid,art.__wikiRaw||art))return 'hidden';
        if(wkLocked(art,'useful'))return 'hidden';
        const l=wkCrewRaw(rawValue(art,'crew')).find(x=>x.id===cid);
        if(!l)return 'none';
        return wkLineView(l).open?'open':'hidden';
    }
    function wkVisibleTeam(raw){
        const id=String(raw.team_article_id||'').trim(),cid=String(raw.id||'');
        if(!id)return id;
        if(wkMember(cid,wkUsefulById(id))!=='hidden')return id;
        // Ещё рано — показываем команду, в которой человек уже виден (бывшая/текущая по сюжету)
        let best='',bestFormer=true;
        allRecords('useful').forEach(a=>{
            if(!/Команды|Организации/.test(String(rawValue(a,'type')||''))||String(rawValue(a,'id'))===id||wkLocked(a,'useful'))return;
            const l=wkCrewRaw(rawValue(a,'crew')).find(x=>x.id===cid);if(!l)return;
            const v=wkLineView(l);if(!v.open||!wkLinkOpen1555(raw,a.__wikiRaw||a))return;
            const former=/^бывш/i.test(v.role);
            if(!best||(bestFormer&&!former)){best=String(rawValue(a,'id'));bestFormer=former;}
        });
        return best;
    }
    function wkVisibleShip(raw,key){
        const id=String(raw[key]||'').trim(),cid=String(raw.id||'');if(!id)return id;
        const art=wkUsefulById(id);if(!art)return id;
        if(wkLocked(art,'useful'))return '';
        if(wkMember(cid,art)==='hidden')return '';
        const team=String(rawValue(art,'team')||'').trim();
        if(team&&wkMember(cid,wkUsefulById(team))==='hidden')return '';
        return id;
    }
    /* глава, с которой корабль (kind='ship') или флаг команды (kind='flag') точно принадлежат персонажу: позже из появления статьи и вступления в экипаж; бывшие роли не считаем */
    window.__wikiShipArcCh=function(cid,kind){try{const raw=window.__wikiRawRecord?window.__wikiRawRecord('character',cid):null;if(!raw)return 0;const art=wkUsefulById(raw[kind==='flag'?'team_article_id':'ship_article_id']);if(!art)return 0;let ch=numericThreshold(rawValue(art,'appearance_chapter'));const l=wkCrewRaw(rawValue(art,'crew')).find(x=>x.id===cid);if(l){const q=l.segs.filter(sg=>!/^бывш/i.test(sg.role||'')&&sg.ch>0).map(sg=>sg.ch);if(q.length)ch=Math.max(ch,Math.min.apply(null,q));}return ch;}catch(e){return 0;}};
    function wkCharById(id){id=String(id||'').trim();if(!id)return null;const a=allRecords('character');for(let i=0;i<a.length;i++){if(String(rawValue(a[i],'id'))===id)return a[i].__wikiRaw||a[i];}return null;}
    function wkVisibleFruits(cr){const v=[cr.fruit_article_id,cr.fruit2_article_id].map(x=>String(x||'').trim()).filter(Boolean);const ts=String(cr.ts_fruit_article_id||'').trim();if(ts&&fruitReached(cr))v.push(ts);return v;}
    // Плод связан с персонажем, но связь ещё скрыта порогом
    function wkFruitGated(cr,fid){if(!cr||!fid)return false;const all=[cr.fruit_article_id,cr.fruit2_article_id,cr.ts_fruit_article_id].map(x=>String(x||'').trim());return all.includes(fid)&&!wkVisibleFruits(cr).includes(fid);}
    function wkList(v){return Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);}
    WK_DERIVE.team_article_id=wkSafe(raw=>{const v=wkVisibleTeam(raw);return v===String(raw.team_article_id||'').trim()?undefined:v;});
    WK_DERIVE.ship_article_id=wkSafe(raw=>{const v=wkVisibleShip(raw,'ship_article_id');return v===String(raw.ship_article_id||'').trim()?undefined:v;});
    WK_DERIVE.ship2_article_id=wkSafe(raw=>{const v=wkVisibleShip(raw,'ship2_article_id');return v===String(raw.ship2_article_id||'').trim()?undefined:v;});
    WK_DERIVE.connect=wkSafe(raw=>{
        const cid=String(raw.id||''),list=wkList(raw.connect);
        const out=list.filter(id=>{
            const u=wkUsefulById(id);
            if(u){const t=String(rawValue(u,'type')||'');
                if(/Команды|Организации/.test(t))return wkMember(cid,u)!=='hidden';
                if(/Корабли/.test(t)){const team=String(rawValue(u,'team')||'').trim();return wkMember(cid,u)!=='hidden'&&!(team&&wkMember(cid,wkUsefulById(team))==='hidden');}
                return true;}
            if(/^fruit_/.test(id))return !wkFruitGated(raw,id);
            return true;
        });
        return out.length===list.length?undefined:out;
    });
    const wkFruitRev=raw=>{if(!raw||!tsFilled(raw.name2))return false;if(spoilerAuditMode)return true;const c=numericThreshold(raw.name2_from_chapter),e=numericThreshold(raw.name2_from_episode);return !!((c&&curSP().chapter>=c)||(e&&curSP().episode>=e));};
    const wkFruitSw=k2=>wkSafe(raw=>wkFruitRev(raw)&&tsFilled(raw[k2])?raw[k2]:undefined);
    const WK_FRUIT_DERIVE={
        name:wkFruitSw('name2'),description:wkFruitSw('description2'),type:wkFruitSw('type2'),image:wkFruitSw('image2'),
        owner:wkSafe(raw=>{
            const fid=String(raw.id||''),ids=wkList(raw.owner);if(!ids.length)return undefined;
            const keep=ids.filter(id=>!wkFruitGated(wkCharById(id),fid));
            if(keep.length===ids.length)return undefined;
            if(keep.length)return keep.join(', ');
            // Предыдущий видимый владелец (например, Абсалом для Сукэ Сукэ но Ми)
            const prev=allRecords('character').find(c=>{const cr=c.__wikiRaw||c;return wkVisibleFruits(cr).includes(fid)&&!wkLocked(c,'character');});
            return prev?String(rawValue(prev,'id')):'';
        }),
        connect:wkSafe(raw=>{const fid=String(raw.id||''),list=wkList(raw.connect);const out=list.filter(id=>!(/^char_/.test(id)&&wkFruitGated(wkCharById(id),fid)));return out.length===list.length?undefined:out;})
    };
    const WK_USEFUL_DERIVE={
        connect:wkSafe(raw=>{
            const art=wkUsefulById(raw.id),list=wkList(raw.connect);if(!art)return undefined;
            const t=String(raw.type||''),team=/Корабли/.test(t)?String(raw.team||'').trim():'';
            const crew=wkCrewRaw(raw.crew);
            const out=list.filter(id=>{
                if(!/^char_/.test(id))return true;
                const l=crew.find(x=>x.id===id);if(l&&!wkLineView(l).open)return false;
                if(team&&wkMember(id,wkUsefulById(team))==='hidden')return false;
                return true;
            });
            return out.length===list.length?undefined:out;
        })
    };
    // Будущие статусы: появляются, когда человек дошёл до главы ИЛИ серии. «Основной» — встаёт первым (с ним карточка и цвет на главной).
    const futureCache=new WeakMap();
    function futureList(raw){
        const value=raw&&raw.future_status,txt=typeof value==='string'?value:JSON.stringify(value||[]);if(!txt.trim())return [];
        const c=futureCache.get(raw);if(c&&c.t===txt)return c.v;
        let v=[];try{const a=JSON.parse(txt);if(Array.isArray(a))v=a.filter(f=>f&&(String(f.s||'').trim()||String(f.rm||'').trim()));}catch(e){}
        futureCache.set(raw,{t:txt,v});return v;
    }
    function futureReached(f){
        return wkStatusReached1574(numericThreshold(f.ch),numericThreshold(f.ep));
    }
    function applyFutureStatus(raw,value){
        const fs=futureList(raw).filter(futureReached);
        // Order dated transitions chronologically; ties and incomparable dates retain editor order.
        fs.sort((a,b)=>{const ac=numericThreshold(a.ch),bc=numericThreshold(b.ch),ae=numericThreshold(a.ep),be=numericThreshold(b.ep);return ac&&bc?ac-bc:ae&&be?ae-be:0;});
        let list=splitStatus(value);
        fs.forEach(f=>{
            const add=splitStatus(f.s),rm=splitStatus(f.rm).map(wkStatusToken1574),addL=add.map(wkStatusToken1574);
            list=list.filter(x=>!rm.includes(wkStatusToken1574(x))&&!addL.includes(wkStatusToken1574(x)));
            list=f.main?add.concat(list):list.concat(add);
        });
        return wkResolveWarlord1574(raw,list,fs).join(', ');
    }
    // v587: будущее прозвище и новое имя: подменяются, когда человек дошёл до главы ИЛИ серии (побеждает последняя достигнутая запись списка)
    const FUT_TXT={nickname:'future_nickname',name:'future_name'};
    function applyFutureText(raw,key,value){
        const fs=futureList({future_status:raw&&raw[key]}).filter(f=>String(f.s||'').trim()&&futureReached(f));
        return fs.length?String(fs[fs.length-1].s).trim():value;
    }
    window.__wikiFutureStatusReached=function(f){try{return futureReached(f||{});}catch(e){return false;}};
    window.__wikiSpoilerProgressNow=function(){return {chapter:curSP().chapter,episode:curSP().episode};};
    // «Фруктовик» ставится сам, если к персонажу привязана статья плода (и этот плод уже открыт по прогрессу).
    const FRUIT_STATUS='Фруктовик';
    const splitStatus=v=>String(v??'').split(',').map(x=>x.trim()).filter(Boolean);
    const isFruitToken=x=>x.toLocaleLowerCase('ru')===FRUIT_STATUS.toLocaleLowerCase('ru');
    function linkedFruitIds(obj){return [obj.fruit_article_id,obj.fruit2_article_id].map(x=>String(x??'').trim()).filter(Boolean);}
    function rawFruitLinked(raw){return ['fruit_article_id','fruit2_article_id','ts_fruit_article_id'].some(k=>String(raw&&raw[k]||'').trim());}
    function applyFruitStatus(obj,value){
        const ids=linkedFruitIds(obj);
        if(!ids.length)return rawFruitLinked(obj.__wikiRaw||obj)?splitStatus(value).filter(x=>!isFruitToken(x)).join(', '):value;
        const list=splitStatus(value).filter(x=>!isFruitToken(x));
        let visible=false;
        try{const arr=typeof fruits!=='undefined'?fruits:[];visible=ids.some(id=>{const f=arr.find(x=>String(rawValue(x,'id'))===id);return f&&(spoilerAuditMode||!isRecordSpoilerActive(f,'fruit'));});}catch(e){}
        if(visible)list.push(FRUIT_STATUS);
        return list.join(', ');
    }
    window.__wikiFruitStatusInfo=function(rec){const raw=rec&&rec.__wikiRaw;if(!raw)return null;return {linked:rawFruitLinked(raw),manual:splitStatus(raw.status).some(isFruitToken)};};
    // Убрать вручную вписанный «Фруктовик» там, где плод привязан (статус теперь ставится сам).
    window.__wikiStripManualFruitStatus=function(){
        let n=0;
        allRecords('character').forEach(r=>{const raw=r.__wikiRaw||r;if(!rawFruitLinked(raw))return;['status','status2'].forEach(k=>{const was=splitStatus(raw[k]);if(!was.some(isFruitToken))return;raw[k]=was.filter(x=>!isFruitToken(x)).join(', ');n++;});});
        if(n){persist(false);refreshWiki();}
        return n;
    };
    window.__wikiCharacterTimeskip=function(rec){
        const raw=rec&&rec.__wikiRaw;const text=String(raw&&raw.timeskip_description||'').trim();if(!text)return '';
        return tsReached(raw)?text:'';
    };
    window.__wikiCharacterTimeskipState=function(rec){const raw=rec&&rec.__wikiRaw;if(!raw)return null;return {reached:tsReached(raw),targets:altPhotoTargets(raw),before:{nickname:raw.nickname,status:raw.status}};};
    window.__wikiCharacterAltPhoto=function(rec){
        const raw=rec&&rec.__wikiRaw;if(!raw||!wkRevealValue1555(raw,'person_link',true)||!String(raw.person2_link||'').trim())return null;
        const pick=(k,d)=>{const v=raw[k];return (v===''||v==null)?d:v;};
        return {active:altPhotoActive(raw),targets:altPhotoTargets(raw),
            first:{url:wkRevealValue1555(raw,'person_link',raw.person_link),y:pick('person_image_position',50),x:pick('person_image_position_x',50),zoom:pick('person_image_zoom',100)},
            second:{url:raw.person2_link,y:pick('person2_image_position',50),x:pick('person2_image_position_x',50),zoom:pick('person2_image_zoom',100)}};
    };

    /* v1555 — independent public reveal policies. Raw records stay lossless for editor/export. */
    const WK_REVEAL1555 = {"char_robin":{"fields":{"name":{"ch":177,"ep":110,"before":"Мисс Олл Сандей"},"team_article_id":{"ch":217,"ep":130,"before":"article_vorks"}},"links":{"article_org_strawhat":{"ch":217,"ep":130},"article_isl_ohara":{"ch":391,"ep":275}},"status":[{"ch":217,"ep":130,"hide":["Пираты Мугивары","Пират"]}]},"char_vivi":{"fields":{"name":{"ch":110,"ep":65,"before":"Мисс Уэнсдэй"}},"status":[{"ch":110,"ep":65,"hide":["Королевская семья"]}],"links":{"article_isl_alabasta":{"ch":110,"ep":65}}},"char_law":{"fields":{"name":{"ch":763,"ep":702,"before":"Трафальгар Ло"}},"links":{"fruit_ope":{"ch":661,"ep":586}}},"char_kizaru":{"fields":{"name":{"ch":507,"ep":401,"before":"Кидзару"}},"links":{"fruit_pika":{"ch":508,"ep":401}}},"char_aramaki":{"fields":{"name":{"ch":1054,"ep":1081,"before":"Рёкугю"},"person_link":{"ch":1053,"ep":1080,"before":""},"poster_link":{"ch":1053,"ep":1080,"before":""}},"links":{"fruit_mori":{"ch":1054,"ep":1081}}},"char_teach":{"fields":{"name":{"ch":234,"ep":151,"before":"Посетитель таверны"},"nickname":{"ch":234,"ep":151,"before":""},"team_article_id":{"ch":234,"ep":151,"before":""}},"links":{"article_org_blackbeard":{"ch":234,"ep":151},"fruit_yami":{"ch":440,"ep":325},"article_org_whitebeard":{"ch":440,"ep":325}},"status":[{"ch":234,"ep":151,"hide":["Пират","Капитан","Антагонист"]}]},"char_pudding":{"fields":{"name":{"ch":812,"ep":763,"before":"Девушка рядом с Линлин"},"nickname":{"ch":850,"ep":817,"before":""},"person_link":{"ch":812,"ep":763,"before":""},"poster_link":{"ch":812,"ep":763,"before":""}},"links":{"fruit_memo_memo_no_mi":{"ch":851,"ep":818},"article_race_threeeyes":{"ch":853,"ep":820},"article_race_hybrids":{"ch":853,"ep":819}}},"char_denjiro":{"fields":{"name":{"ch":973,"ep":976,"before":"Кёсиро"},"person_link":{"ch":973,"ep":976,"before":""},"poster_link":{"ch":973,"ep":976,"before":""}},"links":{"char_oden":{"ch":973,"ep":976},"char_hiyori":{"ch":973,"ep":976}}},"char_alvida":{"fields":{"person_link":{"ch":51,"ep":46,"before":""},"poster_link":{"ch":51,"ep":46,"before":""},"team_article_id":{"ch":1056,"ep":1083,"before":"article_crew_alvida"}},"links":{"fruit_sube":{"ch":98,"ep":52},"article_org_crossguild":{"ch":1056,"ep":1083},"article_crew_buggy":{"ch":54,"ep":46}}},"char_buggy":{"fields":{"team_article_id":{"ch":1058,"ep":1086,"before":"article_crew_buggy"}},"links":{"article_org_crossguild":{"ch":1058,"ep":1086},"article_org_roger":{"ch":19,"ep":8}}},"char_mr3":{"fields":{"team_article_id":{"ch":1056,"ep":1083,"before":"article_vorks"}},"links":{"article_org_crossguild":{"ch":1056,"ep":1083}}},"char_crocodile":{"fields":{"team_article_id":{"ch":1058,"ep":1086,"before":"article_vorks"}},"links":{"article_org_crossguild":{"ch":1058,"ep":1086}}},"char_bellamy":{"fields":{"team_article_id":{"ch":303,"ep":207,"before":"article_crew_bellamy"}},"links":{"article_org_donquixote":{"ch":303,"ep":207}}},"char_brook":{"fields":{"team_article_id":{"ch":489,"ep":381,"before":""}},"links":{"article_org_strawhat":{"ch":489,"ep":381},"fruit_yomi":{"ch":443,"ep":338}},"status":[{"ch":489,"ep":381,"hide":["Пираты Мугивары"]}]},"char_franky":{"fields":{"team_article_id":{"ch":437,"ep":322,"before":""},"nickname":{"ch":346,"ep":244,"before":""}},"links":{"article_org_strawhat":{"ch":437,"ep":322}},"status":[{"ch":437,"ep":322,"hide":["Пираты Мугивары"]}]},"char_jinbe":{"fields":{"team_article_id":{"ch":976,"ep":980,"before":"article_org_sun"}},"links":{"article_org_strawhat":{"ch":976,"ep":980}},"status":[{"ch":976,"ep":980,"hide":["Пираты Мугивары"]}]},"char_usopp":{"fields":{"team_article_id":{"ch":41,"ep":17,"before":""},"nickname":{"ch":367,"ep":257,"before":""}},"links":{"article_org_strawhat":{"ch":41,"ep":17}},"status":[{"ch":41,"ep":17,"hide":["Пираты Мугивары"]}]},"char_sabo":{"fields":{"team_article_id":{"ch":744,"ep":679,"before":""},"person_link":{"ch":744,"ep":678,"before":""},"poster_link":{"ch":744,"ep":678,"before":""}},"links":{"article_revolutia":{"ch":744,"ep":679},"fruit_mera":{"ch":744,"ep":678}}},"char_shiryu":{"fields":{"team_article_id":{"ch":575,"ep":484,"before":""}},"links":{"article_org_blackbeard":{"ch":575,"ep":484},"fruit_suke_suke_no_mi":{"ch":925,"ep":917}}},"char_lucci":{"fields":{"team_article_id":{"ch":1062,"ep":1092,"before":"article_org_galleyla","stages":[{"ch":345,"ep":243,"v":"article_org_cp9"}]}},"links":{"article_org_cp0":{"ch":1062,"ep":1092},"article_org_cp9":{"ch":345,"ep":243},"fruit_neko_leopard":{"ch":349,"ep":246}}},"char_kaku":{"fields":{"team_article_id":{"ch":1062,"ep":1092,"before":"article_org_galleyla","stages":[{"ch":345,"ep":243,"v":"article_org_cp9"}]}},"links":{"article_org_cp0":{"ch":1062,"ep":1092},"article_org_cp9":{"ch":345,"ep":243},"fruit_ushi_giraffe":{"ch":402,"ep":286}}},"char_kalifa":{"fields":{"team_article_id":{"ch":345,"ep":243,"before":"article_org_galleyla"}},"links":{"article_org_cp9":{"ch":345,"ep":243},"article_ability_rokushiki":{"ch":345,"ep":243},"fruit_awa":{"ch":408,"ep":293}}},"char_blueno":{"fields":{"team_article_id":{"ch":345,"ep":243,"before":""},"name":{"ch":339,"ep":240,"before":"Человек в маске"},"person_link":{"ch":339,"ep":240,"before":""},"poster_link":{"ch":339,"ep":240,"before":""}},"links":{"article_org_cp9":{"ch":345,"ep":243},"article_ability_rokushiki":{"ch":345,"ep":243},"fruit_doa":{"ch":374,"ep":263}},"status":[{"ch":345,"ep":243,"hide":["Антагонист"]}]},"char_black_maria":{"links":{"fruit_kumo_rosamygale":{"ch":998,"ep":1013}}},"char_bluegrass":{"links":{"fruit_nori_nori_no_mi":{"ch":1094,"ep":1128}}},"char_king":{"links":{"fruit_ryu_pteranodon":{"ch":930,"ep":924},"article_race_lunarians":{"ch":1033,"ep":1059}}},"char_kanjuro":{"links":{"fruit_fude":{"ch":754,"ep":691}}},"char_tamago":{"links":{"fruit_tama_tama_no_mi":{"ch":0,"ep":816}}},"char_absalom":{"links":{"fruit_suke_suke_no_mi":{"ch":464,"ep":359},"article_crew_thriller":{"ch":449,"ep":343}},"fields":{"name":{"ch":449,"ep":343,"before":"Невидимый незнакомец"},"person_link":{"ch":449,"ep":343,"before":""},"poster_link":{"ch":449,"ep":343,"before":""}}},"char_kuma":{"links":{"fruit_nikyu":{"ch":484,"ep":376},"article_weapon_pacifista":{"ch":509,"ep":402},"char_ginny":{"ch":1095,"ep":1129},"article_race_hybrids":{"ch":1095,"ep":1129}}},"char_bartolomeo":{"links":{"article_org_grandfleet":{"ch":800,"ep":745},"fruit_bari":{"ch":709,"ep":638}}},"fruit_gomu":{"links":{"char_joy_boy":{"ch":1044,"ep":1071}}},"fruit_bara":{"fields":{"image":{"ch":19,"ep":8,"before":""}}},"fruit_sube":{"fields":{"name":{"ch":98,"ep":52,"before":"Неизвестная способность"},"description":{"ch":98,"ep":52,"before":""},"image":{"ch":98,"ep":52,"before":""},"type":{"ch":98,"ep":52,"before":""}},"owners":[{"ch":98,"ep":52,"v":"char_alvida"}]},"fruit_mera":{"owners":[{"ch":158,"ep":94,"v":"char_ace"},{"ch":744,"ep":678,"v":"char_sabo"}]},"fruit_suke_suke_no_mi":{"owners":[{"ch":449,"ep":343,"v":"char_absalom"},{"ch":925,"ep":917,"v":"char_shiryu"}],"fields":{"name":{"ch":464,"ep":359,"before":"Неизвестная способность"},"image":{"ch":464,"ep":359,"before":""},"type":{"ch":464,"ep":359,"before":""}}},"char_akainu":{"fields":{"name":{"ch":550,"ep":459,"before":"Дозорный в плаще"},"person_link":{"ch":550,"ep":459,"before":""},"poster_link":{"ch":550,"ep":459,"before":""},"nickname":{"ch":550,"ep":459,"before":""}},"links":{"fruit_magu":{"ch":554,"ep":463}},"status":[{"ch":550,"ep":459,"hide":["Адмирал"]}]},"char_nami":{"fields":{"team_article_id":{"ch":95,"ep":44,"before":""},"person_link":{"ch":95,"ep":44,"before":""},"poster_link":{"ch":95,"ep":44,"before":""}},"links":{"article_org_strawhat":{"ch":95,"ep":44}},"status":[{"ch":95,"ep":44,"hide":["Пираты Мугивары"]}]},"char_chopper":{"fields":{"team_article_id":{"ch":154,"ep":91,"before":""}},"links":{"article_org_strawhat":{"ch":154,"ep":91},"fruit_hito":{"ch":139,"ep":84}},"status":[{"ch":154,"ep":91,"hide":["Пираты Мугивары","Пират"]}]},"char_zoro":{"fields":{"team_article_id":{"ch":5,"ep":3,"before":""}},"links":{"article_org_strawhat":{"ch":5,"ep":3}},"status":[{"ch":5,"ep":3,"hide":["Пираты Мугивары","Пират"]}]},"char_sanji":{"fields":{"team_article_id":{"ch":68,"ep":30,"before":""},"nickname":{"ch":435,"ep":320,"before":""}},"links":{"article_org_strawhat":{"ch":68,"ep":30},"char_yonji":{"ch":812,"ep":763},"char_reiju":{"ch":812,"ep":763},"char_ichiji":{"ch":812,"ep":763},"char_niji":{"ch":812,"ep":763},"char_judge":{"ch":812,"ep":763},"char_sora":{"ch":812,"ep":763},"article_org_germa":{"ch":812,"ep":763}},"status":[{"ch":68,"ep":30,"hide":["Пираты Мугивары","Пират"]}]},"char_moji":{"fields":{"team_article_id":{"ch":1056,"ep":1083,"before":"article_crew_buggy"}},"links":{"article_org_crossguild":{"ch":1056,"ep":1083}}},"char_cabaji":{"fields":{"team_article_id":{"ch":1056,"ep":1083,"before":"article_crew_buggy"}},"links":{"article_org_crossguild":{"ch":1056,"ep":1083}}},"char_mihawk":{"fields":{"team_article_id":{"ch":1058,"ep":1086,"before":""}},"links":{"article_org_crossguild":{"ch":1058,"ep":1086}}},"char_dazbonce":{"fields":{"team_article_id":{"ch":1058,"ep":1086,"before":"article_vorks"},"name":{"ch":1058,"ep":1086,"before":"Мистер 1"}},"links":{"article_org_crossguild":{"ch":1058,"ep":1086}}},"char_jango":{"fields":{"status":{"ch":172,"ep":129,"before":"Пират"},"team_article_id":{"ch":172,"ep":129,"before":"article_crew_blackcat","after":"article_dozor"}},"links":{"article_dozor":{"ch":172,"ep":129}}},"char_dragon":{"fields":{"name":{"ch":432,"ep":314,"before":"Драгон"},"nickname":{"ch":432,"ep":314,"before":""},"team_article_id":{"ch":432,"ep":314,"before":""}},"links":{"article_revolutia":{"ch":432,"ep":314},"char_luffy":{"ch":432,"ep":314},"article_vint_granma":{"ch":432,"ep":314}},"status":[{"ch":432,"ep":314,"hide":["Революционер"]}]},"char_crocus":{"fields":{"team_article_id":{"ch":506,"ep":400,"before":""}},"links":{"article_org_roger":{"ch":506,"ep":400}}},"char_arlong":{"links":{"article_org_sun":{"ch":521,"ep":415}}},"char_hatchan":{"links":{"article_org_sun":{"ch":521,"ep":415},"article_takoyaki_8":{"ch":228,"ep":0}}},"char_kuroobi":{"links":{"article_org_sun":{"ch":521,"ep":415}}},"char_chew":{"fields":{"name":{"ch":75,"ep":34,"before":"Рыбочеловек из команды Арлонга"}}},"char_bepo":{"links":{"article_race_minks":{"ch":802,"ep":751}}},"char_koala":{"fields":{"team_article_id":{"ch":801,"ep":746,"before":""},"person_link":{"ch":801,"ep":746,"before":""},"poster_link":{"ch":801,"ep":746,"before":""}},"links":{"article_revolutia":{"ch":801,"ep":746}}},"char_xdrake":{"links":{"fruit_ryu_ryu_no_mi_model_allozavr":{"ch":509,"ep":402},"article_org_beasts":{"ch":956,"ep":957}},"status":[{"ch":956,"ep":957,"hide":["Дозорный"]}]},"char_vergo":{"fields":{"team_article_id":{"ch":673,"ep":599,"before":"article_dozor"}},"links":{"article_org_donquixote":{"ch":673,"ep":599},"char_doflamingo":{"ch":673,"ep":599},"char_monet":{"ch":673,"ep":599}},"status":[{"ch":673,"ep":599,"hide":["Антагонист"]}]},"char_viola":{"fields":{"name":{"ch":801,"ep":667,"before":"Вайолет"}},"status":[{"ch":801,"ep":667,"hide":["Королевская семья"]}],"links":{"fruit_giro":{"ch":712,"ep":640},"char_riku_doldo":{"ch":801,"ep":667},"char_scarlett":{"ch":801,"ep":667},"char_rebecca":{"ch":801,"ep":667}}},"char_kinemon":{"fields":{"name":{"ch":672,"ep":598,"before":"Неизвестный самурай"},"person_link":{"ch":672,"ep":598,"before":""},"poster_link":{"ch":672,"ep":598,"before":""}},"links":{"fruit_fuku":{"ch":663,"ep":588}}},"char_momonosuke":{"fields":{"name":{"ch":685,"ep":611,"before":"Маленький дракон"},"person_link":{"ch":696,"ep":622,"before":""},"poster_link":{"ch":696,"ep":622,"before":""}},"status":[{"ch":819,"ep":771,"hide":["Королевская семья"]}],"links":{"fruit_uo_seiryu_art":{"ch":685,"ep":611},"char_toki":{"ch":819,"ep":771},"char_oden":{"ch":819,"ep":771},"char_hiyori":{"ch":819,"ep":771},"article_ame_no_habakiri":{"ch":819,"ep":771},"char_kinemon":{"ch":685,"ep":611}}},"char_onimaru":{"fields":{"name":{"ch":953,"ep":954,"before":"Гюкимару"},"nickname":{"ch":953,"ep":954,"before":"","after":"Гюкимару"},"person_link":{"ch":953,"ep":954,"before":""},"poster_link":{"ch":953,"ep":954,"before":""}},"status":[{"ch":953,"ep":954,"hide":["Лиса"]}],"links":{"fruit_hito_onyudo":{"ch":953,"ep":954}}},"char_stussy":{"fields":{"team_article_id":{"ch":871,"ep":841,"before":""}},"links":{"article_org_cp0":{"ch":871,"ep":841},"char_vegapunk":{"ch":1073,"ep":1105},"fruit_batto_vampire":{"ch":1072,"ep":1104},"char_lucci":{"ch":1062,"ep":1092},"char_kaku":{"ch":1062,"ep":1092}},"status":[{"ch":871,"ep":841,"hide":["Антагонист"]}]},"char_shamrock":{"links":{"char_shanks":{"ch":1138,"ep":1168},"article_weapon_cerberus":{"ch":1138,"ep":1168}}},"char_garling":{"fields":{"team_article_id":{"ch":1125,"ep":1155,"before":"article_org_knights"}},"links":{"article_org_gorosei":{"ch":1125,"ep":1155},"char_shamrock":{"ch":1137,"ep":1167},"char_shanks":{"ch":1138,"ep":1168},"char_mars":{"ch":1125,"ep":1155},"char_warcury":{"ch":1125,"ep":1155},"char_nusjuro":{"ch":1125,"ep":1155},"char_jupeter":{"ch":1125,"ep":1155}},"status":[{"ch":1125,"ep":1155,"hide":["Горосей"]}]},"char_saturn":{"fields":{"name":{"ch":1086,"ep":1120,"before":"Один из Пяти Старейшин"},"nickname":{"ch":1086,"ep":1120,"before":""},"person_link":{"ch":1086,"ep":1120,"before":""},"poster_link":{"ch":1086,"ep":1120,"before":""}},"links":{"fruit_gyuki":{"ch":1094,"ep":1128}}},"char_mars":{"fields":{"name":{"ch":1086,"ep":1120,"before":"Один из Пяти Старейшин"},"nickname":{"ch":1086,"ep":1120,"before":""},"person_link":{"ch":1086,"ep":1120,"before":""},"poster_link":{"ch":1086,"ep":1120,"before":""}},"links":{"fruit_itsumade":{"ch":1110,"ep":1144}}},"char_warcury":{"fields":{"name":{"ch":1086,"ep":1120,"before":"Один из Пяти Старейшин"},"nickname":{"ch":1086,"ep":1120,"before":""},"person_link":{"ch":1086,"ep":1120,"before":""},"poster_link":{"ch":1086,"ep":1120,"before":""}},"links":{"fruit_hoki":{"ch":1110,"ep":1144}}},"char_nusjuro":{"fields":{"name":{"ch":1086,"ep":1120,"before":"Один из Пяти Старейшин"},"nickname":{"ch":1086,"ep":1120,"before":""},"person_link":{"ch":1086,"ep":1120,"before":""},"poster_link":{"ch":1086,"ep":1120,"before":""}},"links":{"fruit_bakotsu":{"ch":1110,"ep":1144}}},"char_jupeter":{"fields":{"name":{"ch":1086,"ep":1120,"before":"Один из Пяти Старейшин"},"nickname":{"ch":1086,"ep":1120,"before":""},"person_link":{"ch":1086,"ep":1120,"before":""},"poster_link":{"ch":1086,"ep":1120,"before":""}},"links":{"fruit_sandworm":{"ch":1110,"ep":1144}}},"char_gunko":{"links":{"char_shamrock":{"ch":1137,"ep":1167},"fruit_aro_aro_no_mi":{"ch":1146,"ep":1176}}},"char_burgess":{"fields":{"team_article_id":{"ch":234,"ep":151,"before":""}},"links":{"article_org_blackbeard":{"ch":234,"ep":151},"fruit_riki_riki_no_mi":{"ch":1063,"ep":1093}}},"char_vanauger":{"fields":{"team_article_id":{"ch":234,"ep":151,"before":""}},"links":{"article_org_blackbeard":{"ch":234,"ep":151},"fruit_vapu_vapu_no_mi":{"ch":1063,"ep":1093}}},"char_docq":{"fields":{"team_article_id":{"ch":234,"ep":151,"before":""}},"links":{"article_org_blackbeard":{"ch":234,"ep":151},"fruit_siku_siku_no_mi":{"ch":1063,"ep":1093}}},"char_devon":{"links":{"fruit_inu_inu_no_mi_model_kyubi_no_kicune":{"ch":925,"ep":917}}},"char_pizarro":{"links":{"fruit_sima_sima_no_mi":{"ch":1080,"ep":1113}}},"char_vasco_shot":{"links":{"fruit_gabu_gabu_no_mi":{"ch":1080,"ep":0}}},"char_sanjuan_wolf":{"links":{"fruit_deka_deka_no_mi":{"ch":1080,"ep":1113}}},"char_pekoms":{"links":{"fruit_kame_kame_no_mi":{"ch":652,"ep":572}}},"char_mr2_bon_clay":{"links":{"fruit_mane":{"ch":156,"ep":92}},"fields":{"name":{"ch":154,"ep":91,"before":"Мистер 2"}}},"char_ace":{"links":{"fruit_mera":{"ch":158,"ep":94},"article_org_whitebeard":{"ch":158,"ep":94}},"fields":{"nickname":{"ch":158,"ep":94,"before":""},"team_article_id":{"ch":158,"ep":94,"before":""}}},"char_big_mom":{"links":{"fruit_soru":{"ch":829,"ep":789}},"fields":{"person_link":{"ch":829,"ep":789,"before":""},"poster_link":{"ch":829,"ep":789,"before":""},"name":{"ch":829,"ep":789,"before":"Большая Мамочка"}}},"char_rayleigh":{"fields":{"team_article_id":{"ch":506,"ep":400,"before":""}},"links":{"article_org_roger":{"ch":506,"ep":400}}},"char_sengoku":{"links":{"fruit_hito_daibutsu":{"ch":571,"ep":480}}},"char_bonney":{"links":{"fruit_tosi_tosi_no_mi":{"ch":499,"ep":393},"char_ginny":{"ch":1098,"ep":1132},"char_kuma":{"ch":1063,"ep":1092}}},"char_aokiji":{"links":{"fruit_hie":{"ch":319,"ep":227}},"fields":{"name":{"ch":1081,"ep":1115,"before":"Аокидзи"}}},"char_hancock":{"links":{"fruit_mero":{"ch":516,"ep":410}}},"char_sandersonia":{"links":{"fruit_hebi_anaconda":{"ch":518,"ep":412}}},"char_marigold":{"links":{"fruit_hebi_king_cobra":{"ch":518,"ep":412}}},"char_hawkins":{"links":{"fruit_wara":{"ch":508,"ep":401}}},"char_kaido":{"links":{"fruit_uo_seiryu":{"ch":921,"ep":912},"char_yamato":{"ch":984,"ep":991}}},"char_ulti":{"links":{"fruit_ryu_pachycephalosaurus":{"ch":983,"ep":990}}},"char_sasaki":{"links":{"fruit_ryu_triceratops":{"ch":998,"ep":1012}}},"char_whos_who":{"links":{"fruit_neko_sabertooth":{"ch":998,"ep":1012}}},"char_queen":{"links":{"fruit_ryu_brachiosaurus":{"ch":945,"ep":945}}},"char_page_one":{"links":{"fruit_ryu_spinosaurus":{"ch":930,"ep":925}}},"char_sugar":{"links":{"fruit_hobi":{"ch":731,"ep":663}}},"char_yamato":{"fields":{"name":{"ch":984,"ep":991,"before":"Человек в маске"},"person_link":{"ch":984,"ep":991,"before":""},"poster_link":{"ch":984,"ep":991,"before":""}},"links":{"char_kaido":{"ch":984,"ep":991},"fruit_inu_inu_no_mi_model_okuti_no_makami":{"ch":1020,"ep":1042}}},"fruit_soru":{"fields":{"name":{"ch":835,"ep":796,"before":"Неизвестная способность"},"type":{"ch":835,"ep":796,"before":""},"image":{"ch":835,"ep":796,"before":""}}},"fruit_sima_sima_no_mi":{"fields":{"name":{"ch":1080,"ep":1122,"before":"Неизвестная островная способность"},"image":{"ch":1080,"ep":1122,"before":""}}},"fruit_uo_seiryu":{"fields":{"name":{"ch":999,"ep":0,"before":"Способность превращаться в дракона"},"type":{"ch":999,"ep":0,"before":""},"image":{"ch":999,"ep":0,"before":""}}},"fruit_uo_seiryu_art":{"fields":{"name":{"ch":1007,"ep":1024,"before":"Искусственный плод Вегапанка"}},"links":{"fruit_uo_seiryu":{"ch":1007,"ep":1024},"char_kaido":{"ch":1007,"ep":1024}}},"fruit_ryu_ryu_no_mi_model_allozavr":{"fields":{"name":{"ch":929,"ep":923,"before":"Неизвестная способность превращения в динозавра"},"image":{"ch":929,"ep":923,"before":""}}},"fruit_batto_vampire":{"fields":{"name":{"ch":1072,"ep":1104,"before":"","after":"Крылатая форма Стусси"},"type":{"ch":1072,"ep":1104,"before":"","after":""},"description":{"ch":1072,"ep":1104,"before":"","after":"Стусси демонстрирует крылатую форму и укус. Источник способности и название плода не подтверждены."},"image":{"ch":1072,"ep":1104,"before":"","after":""},"owner":{"ch":1072,"ep":1104,"before":"","after":""}},"nonFruit":true},"fruit_gyuki":{"fields":{"name":{"ch":1094,"ep":1128,"before":"","after":"Форма Сатурна"},"type":{"ch":1094,"ep":1128,"before":"","after":""},"description":{"ch":1094,"ep":1128,"before":"","after":"Сатурн демонстрирует необычный паукообразный облик. Природа способности не подтверждена."},"image":{"ch":1094,"ep":1128,"before":"","after":""},"owner":{"ch":1094,"ep":1128,"before":"","after":""}},"nonFruit":true},"fruit_itsumade":{"fields":{"name":{"ch":1110,"ep":1144,"before":"","after":"Форма Марса"},"type":{"ch":1110,"ep":1144,"before":"","after":""},"description":{"ch":1110,"ep":1144,"before":"","after":"Марс принимает облик птицеподобного существа. Природа способности не подтверждена."},"image":{"ch":1110,"ep":1144,"before":"","after":""},"owner":{"ch":1110,"ep":1144,"before":"","after":""}},"nonFruit":true},"fruit_hoki":{"fields":{"name":{"ch":1110,"ep":1144,"before":"","after":"Форма Уоркури"},"type":{"ch":1110,"ep":1144,"before":"","after":""},"description":{"ch":1110,"ep":1144,"before":"","after":"Уоркури принимает облик кабаноподобного существа. Природа способности не подтверждена."},"image":{"ch":1110,"ep":1144,"before":"","after":""},"owner":{"ch":1110,"ep":1144,"before":"","after":""}},"nonFruit":true},"fruit_bakotsu":{"fields":{"name":{"ch":1110,"ep":1144,"before":"","after":"Форма Нюсджуро"},"type":{"ch":1110,"ep":1144,"before":"","after":""},"description":{"ch":1110,"ep":1144,"before":"","after":"Нюсджуро принимает облик скелетоподобного коня. Природа способности не подтверждена."},"image":{"ch":1110,"ep":1144,"before":"","after":""},"owner":{"ch":1110,"ep":1144,"before":"","after":""}},"nonFruit":true},"fruit_sandworm":{"fields":{"name":{"ch":1110,"ep":1144,"before":"","after":"Форма Джу Питера"},"type":{"ch":1110,"ep":1144,"before":"","after":""},"description":{"ch":1110,"ep":1144,"before":"","after":"Джу Питер принимает облик огромного червя. Природа способности не подтверждена."},"image":{"ch":1110,"ep":1144,"before":"","after":""},"owner":{"ch":1110,"ep":1144,"before":"","after":""}},"nonFruit":true},"char_kuro":{"fields":{"name":{"ch":26,"ep":11,"before":"Клахадор"},"nickname":{"ch":26,"ep":11,"before":""},"person_link":{"ch":26,"ep":11,"before":""},"poster_link":{"ch":26,"ep":11,"before":""},"team_article_id":{"ch":26,"ep":11,"before":""},"ship_article_id":{"ch":26,"ep":11,"before":""}},"status":[{"ch":26,"ep":11,"hide":["Пират","Капитан","Антагонист"]}],"links":{"article_crew_blackcat":{"ch":26,"ep":11},"article_ship_bezanblack":{"ch":26,"ep":11},"reward_013":{"ch":26,"ep":11}}},"char_demalo_black":{"fields":{"name":{"ch":601,"ep":521,"before":"Самозванец"},"nickname":{"ch":601,"ep":521,"before":""},"poster_link":{"ch":601,"ep":521,"before":""}},"links":{"reward_106":{"ch":601,"ep":521}}},"char_zeff":{"fields":{"nickname":{"ch":47,"ep":22,"before":""}}},"char_gin":{"fields":{"nickname":{"ch":0,"ep":27,"before":""}}},"char_doublefinger":{"links":{"fruit_toge":{"ch":190,"ep":117}},"holdFields":["nickname"]},"article_org_crossguild":{"fields":{"description":{"ch":1058,"ep":1086,"before":"В газете сообщают о новой организации, которая назначает награды за головы дозорных."},"image":{"ch":1058,"ep":1086,"before":""}},"links":{"char_buggy":{"ch":1058,"ep":1086},"char_crocodile":{"ch":1058,"ep":1086},"char_mihawk":{"ch":1058,"ep":1086},"char_dazbonce":{"ch":1058,"ep":1086},"char_mr3":{"ch":1058,"ep":1086},"char_alvida":{"ch":1058,"ep":1086},"char_cabaji":{"ch":1058,"ep":1086},"char_moji":{"ch":1058,"ep":1086}}},"article_pluton":{"fields":{"description":{"ch":1056,"ep":1083,"before":"Крокодайл спрашивает Кобру о местонахождении Плутона.","after":"Древнее оружие Плутон находится в Вано. Робин узнаёт о его местонахождении и рассказывает об этом команде.","stages":[{"ch":1053,"ep":1080,"v":"Робин узнаёт, что Плутон связан со страной Вано."},{"ch":1055,"ep":1082,"v":"В старом Вано объясняют, где находится Плутон и как это связано с границами страны."}]},"image":{"ch":1055,"ep":1082,"before":""}},"links":{"article_isl_wano":{"ch":1053,"ep":1080}},"holdLinks":["char_joy_boy"]},"article_ship_merry":{"fields":{"description":{"ch":430,"ep":312,"before":"Корабль, который Кая дарит команде Луффи в деревне Сиропа."}}},"article_ship_sunny":{"fields":{"name":{"ch":439,"ep":324,"before":"Новый корабль Мугивар"},"description":{"ch":439,"ep":324,"before":"Новый корабль команды Луффи, построенный Фрэнки и корабелами Water 7.","after":"Второй корабль Мугивар, построенный Фрэнки и корабелами Water 7 из дерева Адама."}}},"article_weapon_yoru":{"fields":{"description":{"ch":96,"ep":49,"before":"Большой чёрный меч, которым пользуется Дракуль Михоук."}}},"article_vado_ichimondzhi":{"fields":{"description":{"ch":97,"ep":49,"before":"Один из мечей Ророноа Зоро."}},"links":{"char_kuina":{"ch":5,"ep":19}}},"article_weapon_kabuto":{"fields":{"image":{"ch":598,"ep":517,"before":""},"description":{"ch":390,"ep":274,"before":"Усопп пользуется рогаткой и различными снарядами."}}},"article_weapon_pacifista":{"fields":{"description":{"ch":509,"ep":402,"before":"На Сабаоди появляются бойцы, внешне похожие на Бартоломью Куму. Их природа пока не объяснена."}},"links":{"char_kuma":{"ch":509,"ep":402},"char_vegapunk":{"ch":509,"ep":402}}},"article_ship_seatrain":{"fields":{"description":{"ch":352,"ep":248,"before":"Морской поезд, который движется по рельсам над водой.","after":"Морской поезд «Пыхтящий Том» построен Томом и его учениками Фрэнки и Айсбергом. Используется для сообщения между островами."}},"links":{"char_franky":{"ch":352,"ep":248},"char_iceburg":{"ch":352,"ep":248},"char_tom":{"ch":352,"ep":248}}},"article_ship_oro":{"links":{"char_tom":{"ch":352,"ep":248}}},"article_vorks":{"fields":{"description":{"ch":192,"ep":117,"before":"Организация, члены которой выполняют поручения под кодовыми именами.","after":"Преступная организация, созданная Крокодайлом для захвата власти в Алабасте.","stages":[{"ch":127,"ep":77,"v":"Преступная организация, которой руководит Мистер 0."}]}},"links":{"char_crocodile":{"ch":127,"ep":77},"char_vivi":{"ch":110,"ep":65},"article_isl_alabasta":{"ch":110,"ep":65}}},"article_revolutia":{"fields":{"description":{"ch":432,"ep":314,"before":"Организация, противостоящая Мировому правительству."}}},"article_org_redhair":{"fields":{"description":{"ch":432,"ep":314,"before":"Пиратская команда Шанкса."}}},"article_org_roger":{"fields":{"description":{"ch":967,"ep":969,"before":"Пиратская команда Гол Д. Роджера."}}},"article_org_blackbeard":{"fields":{"description":{"ch":957,"ep":958,"before":"Команда пиратов, о которой становится известно в Джае.","after":"Команда Маршалла Д. Тича, одного из Йонко.","stages":[{"ch":234,"ep":151,"v":"Команда пиратов под руководством Маршалла Д. Тича."}]},"image":{"ch":234,"ep":151,"before":""}},"links":{"char_teach":{"ch":234,"ep":151}}},"article_org_gorosei":{"fields":{"description":{"ch":908,"ep":889,"before":"Пять руководителей Мирового правительства, принимающих важнейшие решения."}},"links":{"char_im":{"ch":908,"ep":889},"char_garling":{"ch":1125,"ep":1155}}},"article_org_knights":{"holdLinks":["char_im"]},"article_org_cp9":{"links":{"char_lucci":{"ch":345,"ep":243},"char_kaku":{"ch":345,"ep":243},"char_kalifa":{"ch":345,"ep":243},"char_blueno":{"ch":345,"ep":243},"char_spandam":{"ch":375,"ep":264}}},"char_coby":{"status":[{"ch":7,"ep":3,"hide":["Дозорный"]}]},"article_crew_buggy":{"fields":{"description":{"ch":1058,"ep":1086,"before":"Команда Багги, действующая в Орандж-тауне.","after":"Команда Багги, действовавшая в Орандж-тауне. Позднее Багги становится публичным лицом Кросс Гильдии."}}},"article_crew_blackcat":{"fields":{"description":{"ch":26,"ep":11,"before":"Пиратская команда, которая появляется у деревни Сиропа."}}},"article_crew_saruyama":{"fields":{"description":{"ch":236,"ep":152,"before":"Союз команд Масиры и Сёдзё и их товарищей."}}},"article_crew_barto":{"fields":{"description":{"ch":800,"ep":746,"before":"Пиратская команда Бартоломео."}}},"article_crew_beautiful":{"fields":{"description":{"ch":800,"ep":746,"before":"Пиратская команда Кавендиша."}}},"article_crew_happo":{"fields":{"description":{"ch":800,"ep":746,"before":"Пиратский флот из страны Хаппо."}}},"article_crew_yontamaria":{"fields":{"description":{"ch":800,"ep":746,"before":"Флот под началом Орлумбуса."}}},"article_crew_thriller":{"fields":{"description":{"ch":455,"ep":349,"before":"Команда, обосновавшаяся на огромном корабле Триллер Барк.","after":"Команда Гекко Мории. Он использует силу теней, а доктор Хогбак занимается созданием тел для зомби."},"image":{"ch":455,"ep":349,"before":""}}},"article_crew_giants":{"holdLinks":["char_oars"],"fields":{"description":{"ch":118,"ep":71,"before":"Команда великанов из Эльбафа."}}},"article_crew_newgiant":{"fields":{"crew":{"ch":901,"ep":876,"before":"char_hajrudin — Капитан"}}},"char_im":{"fields":{"name":{"ch":908,"ep":889,"before":"Неизвестная фигура"},"person_link":{"ch":908,"ep":889,"before":""},"poster_link":{"ch":908,"ep":889,"before":""}}},"article_haki":{"fields":{"description":{"ch":597,"ep":516,"before":"В разговоре о силе пирата звучит понятие Хаки. Его природа пока не объяснена.","after":"Хаки — сила духа. Рэйли объясняет три вида: Хаки Наблюдения помогает ощущать присутствие и предугадывать действия; Хаки Вооружения позволяет усиливать защиту и удары, в том числе против пользователей логии; Королевское Хаки позволяет подавлять волю других и доступно не каждому.","stages":[{"ch":434,"ep":316,"v":"Хаки связано с силой духа. При появлении Шанкса на корабле Белоуса часть команды теряет сознание."}]},"image":{"ch":597,"ep":516,"before":""}},"links":{"char_joy_boy":{"ch":1122,"ep":1153},"article_ability_blackleg":{"ch":597,"ep":516}}},"article_race_minks":{"fields":{"description":{"ch":805,"ep":754,"before":"На спине огромного слона живёт народ минков, внешне похожих на зверей.","after":"Минки — народ людей-зверей с острова Дзо. В бою они применяют электричество, называемое Электро."},"image":{"ch":805,"ep":754,"before":""}},"links":{"char_bepo":{"ch":805,"ep":754}}},"article_race_lunarians":{"fields":{"description":{"ch":1035,"ep":1062,"before":"Редкий народ, о котором говорят во время боёв на Онигасиме. Его представители способны создавать огонь.","after":"Лунариане — редкий народ, когда-то живший на Рэд Лайне. Их отличают тёмная кожа, белые волосы, чёрные крылья и пламя за спиной. В бою Кинга показывают связь пламени с его стойкостью."},"image":{"ch":1035,"ep":1062,"before":""}},"links":{"char_king":{"ch":1033,"ep":1059}},"holdLinks":["article_race_birkans","arc_cover_enel_space"]},"article_race_threeeyes":{"links":{"char_pudding":{"ch":853,"ep":820}}},"article_race_hybrids":{"links":{"char_pudding":{"ch":853,"ep":820}},"holdLinks":["char_kuma"]},"article_race_merfolk":{"fields":{"description":{"ch":603,"ep":523,"before":"Подводный народ с рыбьим хвостом вместо ног.","after":"Русалки и русалы — подводный народ, многие представители которого живут на Острове Рыболюдей. У женщин-русалок хвост может раздваиваться с тридцати лет."},"image":{"ch":603,"ep":523,"before":""}},"links":{"char_kokoro":{"ch":421,"ep":302}}},"article_race_giants":{"fields":{"description":{"ch":118,"ep":71,"before":"Народ исполинов. На Литл Гарден Мугивары встречают двух великанов."}}},"article_race_birkans":{"holdLinks":["article_race_lunarians","char_enel"]},"article_race_skypieans":{"fields":{"description":{"ch":302,"ep":195,"before":"Жители небесных островов. У многих из них есть небольшие крылья.","after":"Среди небесных народов известны жители Скайпии, шандийцы и выходцы с Бирки."},"image":{"ch":302,"ep":195,"before":""}},"links":{"article_race_birkans":{"ch":302,"ep":195},"char_enel":{"ch":254,"ep":167}}},"article_race_shandia":{"fields":{"description":{"ch":253,"ep":165,"before":"Крылатые воины, которые стремятся вернуть Верхний Двор.","after":"Шандийцы — народ, чья родная земля когда-то была частью Джаи и оказалась в небе. Они борются за возвращение Верхнего Двора."}},"links":{"article_isl_jaya":{"ch":253,"ep":165},"char_noland":{"ch":286,"ep":187}}},"article_race_kuja":{"fields":{"description":{"ch":597,"ep":516,"before":"Народ женщин-воительниц, живущий на Амазон Лили.","after":"Куджа — народ воительниц с Амазон Лили. Они используют Хаки в бою, а их правительница — Боа Хэнкок."}},"links":{"char_hancock":{"ch":516,"ep":410}}},"article_ability_rokushiki":{"fields":{"description":{"ch":348,"ep":245,"before":"Агенты CP9 называют свои сверхчеловеческие боевые техники Рокусики."}}},"article_ability_blackleg":{"fields":{"name":{"ch":435,"ep":320,"before":"Боевой стиль Санджи"},"description":{"ch":597,"ep":516,"before":"Санджи сражается ударами ногами, сохраняя руки для приготовления пищи.","after":"Боевой стиль Санджи основан на ударах ногами. Его техника развивается по мере путешествия; Хаки — отдельная сила, а не исходное свойство стиля."}},"links":{"article_haki":{"ch":597,"ep":516}}},"article_karate":{"fields":{"description":{"ch":629,"ep":549,"before":"Боевое искусство рыболюдей. Курооби применяет его в бою.","after":"Боевое искусство, которое используют рыболюди и некоторые люди. Опытный боец может воздействовать на воду вокруг себя и передавать через неё удар, в том числе через воду в теле противника."}}},"article_ponegliph":{"fields":{"description":{"ch":395,"ep":277,"before":"Древние каменные блоки с надписями на неизвестном большинству людей языке.","after":"Понеглифы — древние камни с надписями. Исследователи Охары пытались узнать по ним историю мира."}},"links":{"char_joy_boy":{"ch":628,"ep":548},"article_road_poneglyph":{"ch":818,"ep":769},"article_isl_ohara":{"ch":391,"ep":275}}},"article_road_poneglyph":{"fields":{"description":{"ch":818,"ep":770,"before":"Особый красный Понеглиф, найденный на Дзо.","after":"Четыре Дорожных Понеглифа указывают четыре точки, по которым можно определить местоположение последнего острова."}},"links":{"article_isl_laugh_tale":{"ch":967,"ep":968},"article_isl_wano":{"ch":1055,"ep":1082}}},"article_isl_dawn":{"fields":{"description":{"ch":1,"ep":4,"before":"Остров в Ист-Блю, где находится деревня Фуша.","after":"Остров в Ист-Блю, родной край Луффи и место его встречи с Шанксом."}},"links":{"char_ace":{"ch":582,"ep":493},"char_sabo":{"ch":583,"ep":494}}},"article_isl_shells":{"fields":{"description":{"ch":7,"ep":3,"before":"Город в Ист-Блю с базой Морского Дозора под началом капитана Моргана."}}},"article_isl_orange":{"fields":{"description":{"ch":21,"ep":8,"before":"Портовый город в Ист-Блю, где действуют Пираты Багги."}}},"article_isl_syrup":{"fields":{"description":{"ch":41,"ep":17,"before":"Тихая деревня на островах Гекко, в которой живёт Усопп."}}},"article_isl_conomi":{"fields":{"description":{"ch":95,"ep":44,"before":"Архипелаг в Ист-Блю, где расположена деревня Кокояси. Пираты Арлонга требуют дань с местных жителей.","after":"Архипелаг в Ист-Блю с деревней Кокояси. После столкновения с Мугиварами власть Арлонга над деревнями заканчивается."}}},"article_isl_whisky":{"fields":{"description":{"ch":114,"ep":67,"before":"Город на первом острове Гранд Лайна, где пиратов встречают местные жители."}}},"article_isl_little_garden":{"fields":{"description":{"ch":118,"ep":71,"before":"Доисторический остров с джунглями и динозаврами."}}},"article_isl_drum":{"fields":{"description":{"ch":154,"ep":91,"before":"Заснеженный остров с горами-цилиндрами.","after":"Заснеженное королевство, где Мугивары познакомились с Чоппером и противостояли Ваполу."}}},"article_isl_alabasta":{"fields":{"description":{"ch":192,"ep":117,"before":"Пустынное королевство, где усиливается конфликт между властью и жителями."}}},"article_isl_jaya":{"fields":{"description":{"ch":253,"ep":165,"before":"Остров с пиратским городом Мок-таун. Мугивары ищут сведения о небесных островах."}},"links":{"article_race_shandia":{"ch":253,"ep":165}}},"article_isl_skypiea":{"fields":{"description":{"ch":302,"ep":195,"before":"Небесный остров в облаках над Гранд Лайном."}}},"article_isl_water7":{"fields":{"description":{"ch":441,"ep":325,"before":"Город корабелов и верфей, куда приезжают за ремонтом кораблей."}},"links":{"article_mat_adam":{"ch":431,"ep":313}}},"article_isl_enies":{"fields":{"description":{"ch":430,"ep":312,"before":"Судебный остров Мирового правительства, где никогда не наступает ночь."}}},"article_isl_ohara":{"fields":{"description":{"ch":397,"ep":278,"before":"Остров, где живут учёные и проходит детство Робин."}},"links":{"char_jaguar_saul":{"ch":392,"ep":275},"article_ponegliph":{"ch":395,"ep":277}}},"article_isl_thriller":{"fields":{"description":{"ch":455,"ep":349,"before":"Огромный корабль-остров в туманном Флорианском треугольнике."}}},"article_isl_sabaody":{"fields":{"description":{"ch":498,"ep":392,"before":"Архипелаг гигантских мангровых деревьев у Рэд Лайна."}}},"article_isl_amazon_lily":{"fields":{"description":{"ch":516,"ep":410,"before":"Остров в Калм Белте, населённый женщинами-воительницами Куджа."}}},"article_isl_marineford":{"fields":{"description":{"ch":580,"ep":489,"before":"Остров, где расположен штаб Морского Дозора."}}},"article_isl_punk_hazard":{"fields":{"description":{"ch":699,"ep":625,"before":"Остров с необычным сочетанием огня и льда.","after":"Остров, разделённый на пылающую и ледяную половины после битвы двух адмиралов; здесь находилась лаборатория Цезаря Клауна."}}},"article_isl_dressrosa":{"fields":{"description":{"ch":801,"ep":746,"before":"Королевство с необычными живыми игрушками, которым правит Донкихот Дофламинго."}},"links":{"article_crew_ideo":{"ch":800,"ep":746},"article_crew_yontamaria":{"ch":800,"ep":746}}},"article_isl_zou":{"fields":{"description":{"ch":818,"ep":769,"before":"Остров на спине огромного слона.","after":"Остров на спине Зунеши, родина минков. Внутри дерева хранится красный Понеглиф.","stages":[{"ch":804,"ep":753,"v":"Остров на спине огромного слона, населённый минками."}]}},"links":{"article_road_poneglyph":{"ch":818,"ep":769}}},"article_isl_totto_land":{"fields":{"description":{"ch":902,"ep":877,"before":"Владения Большой Мамочки, состоящие из островов с необычной архитектурой и сладостями.","after":"Королевство Большой Мамочки. На Пирожном острове разворачиваются события, связанные со свадьбой Санджи и Пудинг."}},"links":{"char_sanji":{"ch":812,"ep":763}}},"article_isl_wano":{"fields":{"description":{"ch":1057,"ep":1085,"before":"Закрытая страна самураев, окружённая водопадами и горами.","after":"Закрытая страна самураев, пережившая годы правления Ороти и Кайдо."}},"links":{"article_road_poneglyph":{"ch":1055,"ep":1082}}},"article_isl_elbaph":{"fields":{"description":{"ch":1132,"ep":1162,"before":"Страна великанов, о которой Мугивары слышали во время путешествия.","after":"Страна великанов с поселениями на огромном дереве."}}},"char_perona":{"links":{"fruit_horo":{"ch":461,"ep":356}}},"char_moria":{"links":{"fruit_kage":{"ch":455,"ep":349}}},"char_smoker":{"links":{"fruit_moku":{"ch":100,"ep":53}}},"char_enel":{"links":{"fruit_goro":{"ch":274,"ep":180}}},"char_garp":{"holdLinks":["char_chinjao"],"links":{"char_rocks":{"ch":957,"ep":958}}},"char_yasopp":{"links":{"char_usopp":{"ch":25,"ep":9}}},"char_helmeppo":{"status":[{"ch":0,"ep":68,"hide":["Дозорный"]}]},"fruit_moku":{"holdFields":["image"]}};
    const wkRevealCache1555 = new WeakMap();
    function wkPolicy1555(raw){
        if(!raw)return {};
        const def=WK_REVEAL1555[String(raw.id||'')]||{};
        const txt=String(raw.reveal_rules||'').trim();if(!txt)return def;
        const old=wkRevealCache1555.get(raw);if(old&&old.txt===txt)return old.v;
        let v=def;try{const p=JSON.parse(txt);if(p&&typeof p==='object'&&!Array.isArray(p))v={...def,...p,fields:{...def.fields,...p.fields},links:{...def.links,...p.links}};}catch(e){}
        wkRevealCache1555.set(raw,{txt,v});return v;
    }
    function wkGate1555(g){return !!(g&&(numericThreshold(g.ch)||numericThreshold(g.ep))&&wkReachedAt(g.ch,g.ep));}
    function wkRevealValue1555(raw,k,value){
        const policy=wkPolicy1555(raw);if(!spoilerAuditMode&&Array.isArray(policy.holdFields)&&policy.holdFields.includes(k))return '';const g=policy.fields?.[k];if(!g)return value;
        if(spoilerAuditMode||wkGate1555(g))return Object.prototype.hasOwnProperty.call(g,'after')?g.after:value;
        let v=g.before??'';if(Array.isArray(g.stages))g.stages.forEach(x=>{if(wkGate1555(x))v=x.v;});return v;
    }
    function wkRawById1555(id){
        const r=characterMap[id]||fruitMap[id]||usefulArticleMap[id]||storyArcs.find(x=>x.id===id)||rewards.find(x=>x.id===id)||null;
        return r&&(r.__wikiRaw||r);
    }
    /* v1558: same crew gate for visible roles and reciprocal relations; never return future segments. */
    function wkCrewIdentity1558(l){
        if(l.id)return wkRawById1555(l.id);
        const name=String(l.name||'').trim();if(!name)return null;
        const matches=characters.filter(c=>String(rawValue(c,'name')||'').trim()===name);
        return matches.length===1?(matches[0].__wikiRaw||matches[0]):null;
    }
    function wkCrewPair1558(org,person){
        if(!org||!person||!org.crew||!/^char_/.test(String(person.id||'')))return true;
        const match=x=>x.id===person.id||(!x.id&&x.name===person.name);
        const l=wkCrewRaw(org.crew).find(match);if(!l)return true;
        if(isRecordSpoilerActiveRaw(org,'useful'))return false;
        const visible=wkCrewRaw(wkRevealValue1555(org,'crew',org.crew)).find(match);
        return !!visible&&wkLineView(visible).open;
    }
    function wkPublicCrew1558(raw,value){
        if(isRecordSpoilerActiveRaw(raw,'useful'))return '';
        return wkCrewRaw(value).map(l=>{
            const view=wkLineView(l);if(!view.open)return '';
            const c=wkCrewIdentity1558(l);
            if(l.id&&!c)return '';
            if(c&&(c.__wikiDraft||isRecordSpoilerActiveRaw(c,'character')||!wkLinkOpen1555(raw,c)))return '';
            const label=c?String(c.id):l.name;
            return label?(label+(view.role?' — '+view.role:'')):'';
        }).filter(Boolean).join('\n');
    }
    function wkLinkOpen1555(a,b){
        if(spoilerAuditMode)return true;
        if(!a||!b)return true;
        const ar=typeof a==='object'?a:wkRawById1555(a),br=typeof b==='object'?b:wkRawById1555(b);
        const aid=String(ar?.id||a),bid=String(br?.id||b);
        const ap=ar?wkPolicy1555(ar):WK_REVEAL1555[aid]||{},bp=br?wkPolicy1555(br):WK_REVEAL1555[bid]||{};
        const ga=ap.links?.[bid],gb=bp.links?.[aid];
        return !(ap.holdLinks||[]).includes(bid)&&!(bp.holdLinks||[]).includes(aid)&&(!ga||wkGate1555(ga))&&(!gb||wkGate1555(gb))&&wkCrewPair1558(ar,br)&&wkCrewPair1558(br,ar);
    }
    window.__wkLinkOpen1555=wkLinkOpen1555;
    function wkNicknameOpen1557(raw,n){
        let c=raw['nickname'+n+'_from_chapter'],e=raw['nickname'+n+'_from_episode'];if(n===2&&!numericThreshold(c)&&!numericThreshold(e)){c=raw.person2_from_chapter;e=raw.person2_from_episode;}
        return spoilerAuditMode||((numericThreshold(c)||numericThreshold(e))&&wkReachedAt(c,e));
    }
    function wkNickname1557(raw,v){for(const n of [2,3])if(tsFilled(raw['nickname'+n])&&wkNicknameOpen1557(raw,n))v=raw['nickname'+n];return v;}
    function wkGallery1557(v){
        if(spoilerAuditMode)return v;
        if(!v)return '';
        try{const arr=typeof v==='string'?JSON.parse(v):v;if(!Array.isArray(arr))return '';
            return JSON.stringify(arr.filter(x=>x&&typeof x==='object'&&(numericThreshold(x.ch)||numericThreshold(x.ep))&&wkReachedAt(x.ch,x.ep)));
        }catch(e){return '';}
    }
    function wkTargetType1560(id){return id.startsWith('char_')?'character':id.startsWith('fruit_')?'fruit':/^reward_/i.test(id)?'reward':id.startsWith('article_')?'useful':id.startsWith('arc_')||id.startsWith('film_')?'story':'';}
    function wkTargetOpen1560(raw,id){
        const t=wkRawById1555(id),type=wkTargetType1560(id);
        return !!t&&!!type&&t.__wikiDraft!==true&&String(t.__wikiDraft).toLowerCase()!=='true'&&!isRecordSpoilerActiveRaw(t,type)&&wkLinkOpen1555(raw,t);
    }
    function wkStoryTextOpen1560(a){
        if(spoilerAuditMode)return true;
        const raw=a&&(a.__wikiRaw||a);if(!raw)return false;
        if(raw.movie===true||String(raw.movie)==='true'||raw.saga==='Полнометражные фильмы')return isFilmWatchedForSpoilers(raw.id);
        const max=v=>Math.max(0,...(String(v||'').match(/\d+/g)||[]).map(Number));
        const ch=max(raw.chapters),ep=max(raw.episodes);
        return !!((ch||ep)&&wkReachedAt(ch,ep));
    }
    window.__wkStoryTextOpen1560=wkStoryTextOpen1560;
    function wkStoryMemberOpen1560(a,c){
        if(spoilerAuditMode)return true;
        if(!c||!wkTargetOpen1560(a,String(c.id)))return false;
        if(wkStoryTextOpen1560(a))return true;
        const p=recordReleaseTargets('character',c);
        const inRange=(text,n)=>!!n&&String(text||'').split(',').some(seg=>{const a=seg.match(/\d+/g);return a&&n>=Number(a[0])&&n<=Number(a[a.length-1]);});
        if((inRange(a.chapters,p.chapter)&&wkReachedAt(p.chapter,0))||(inRange(a.episodes,p.episode)&&wkReachedAt(0,p.episode)))return true;
        return wkBioParts(c['at_'+a.id]).some(x=>(x.ch||x.ep)&&wkReachedAt(x.ch,x.ep));
    }
    // Read exactly the same masked fields at the intersection of the reader's
    // progress and the historical arc. Synchronous read only; no save or event.
    window.__wkHistoricalCharacter1560=function(rec,arc){
        if(!rec)return null;
        const pick=()=>({name:rec.name,nickname:rec.nickname,status:rec.status,person_link:rec.person_link,person_image_position_x:rec.person_image_position_x,person_image_position:rec.person_image_position,person_image_zoom:rec.person_image_zoom});
        if(!arc)return pick();
        const end=wkArcEnd(arc.id);if(!end.ch&&!end.ep)return pick();
        const actual=curSP(),audit=spoilerAuditMode,old=wkHistoricalMoment1560;
        wkHistoricalMoment1560={chapter:audit?end.ch:Math.min(actual.chapter||0,end.ch),episode:audit?end.ep:Math.min(actual.episode||0,end.ep)};
        spoilerAuditMode=false;
        try{
            if(isRecordSpoilerActiveRaw(rec.__wikiRaw||rec,'character'))return null;
            return pick();
        }finally{wkHistoricalMoment1560=old;spoilerAuditMode=audit;}
    };
    function wkPublic1555(raw,k,v,type){
        if(type==='character'&&k==='person_link'&&wkElderEarlyPhoto1781(raw)){
            const photo=wkLatestArcPhoto(raw,!!wkHistoricalMoment1560);
            if(photo&&v===photo.u)return v;
        }
        v=wkRevealValue1555(raw,k,v);
        if(type==='reward'&&wkDoflamingoCorrection1571(raw)){
            const corrected={appearance_chapter:'234',appearance_episode:'151',arc:'Джая',arc_anime:'Джая',saga:'Небесный Остров',saga_anime:'Небесный Остров'};
            if(Object.prototype.hasOwnProperty.call(corrected,k))v=corrected[k];
        }
        if(!spoilerAuditMode&&type==='reward'){
            if(['reward','ka','rank','rank_total','reward_image'].includes(k)&&isRecordSpoilerActiveRaw(raw,'reward'))return k==='reward'||k==='ka'?0:'';
            if(k==='reward_image'){const owner=wkRawById1555(raw.character_id);if(owner&&(!wkRevealValue1555(owner,'person_link',true)||wkRevealValue1555(owner,'name',owner.name)!==owner.name))return '';}
        }
        if(!spoilerAuditMode&&type==='character'){
            if(k==='person2_link'&&!tsReached(raw))return '';
            if(k==='nickname2'&&!wkNicknameOpen1557(raw,2))return '';
            if(k==='nickname3'&&!wkNicknameOpen1557(raw,3))return '';
        }
        if(k==='gallery')v=wkGallery1557(v);
        if(type==='character'&&!wkRevealValue1555(raw,'person_link',true)){if(k==='person_link_fallbacks')return [];if(k==='gallery'||k==='person2_link'||k==='photo_auto'||k==='photo_auto_prev')return '';}
        if(type==='character'&&k==='status'&&!spoilerAuditMode){const p=wkPolicy1555(raw);const hidden=(p.status||[]).filter(g=>!wkGate1555(g)).flatMap(g=>g.hide||[]);v=splitStatus(v).filter(x=>!hidden.includes(x)).join(', ');}
        if(type==='character'&&['fruit_article_id','fruit2_article_id','team_article_id','ship_article_id','ship2_article_id'].includes(k)&&v&&(!wkLinkOpen1555(raw,String(v))||(!spoilerAuditMode&&!wkTargetOpen1560(raw,String(v)))))return '';
        if(type==='character'&&['fruit_article_id','fruit2_article_id'].includes(k)&&v&&!spoilerAuditMode){const f=wkRawById1555(String(v));if(f&&wkPolicy1555(f).nonFruit)return '';}
        if(type==='fruit'&&k==='owner'){
            const stages=wkPolicy1555(raw).owners;if(Array.isArray(stages)){v='';stages.forEach(g=>{if(spoilerAuditMode||wkGate1555(g))v=g.v;});}
            v=wkList(v).filter(id=>wkLinkOpen1555(raw,id)).join(', ');
        }
        if(type==='useful'&&k==='team'&&v&&!spoilerAuditMode){const t=wkRawById1555(String(v));if(!t||isRecordSpoilerActiveRaw(t,'useful')||!wkLinkOpen1555(raw,t))return '';}
        if(k==='connect'||k==='characters')return wkList(v).filter(id=>{
            if(spoilerAuditMode)return true;
            if(!wkTargetOpen1560(raw,id))return false;
            if(type==='story'&&wkTargetType1560(id)==='character')return wkStoryMemberOpen1560(raw,wkRawById1555(id));
            if(type==='character'&&wkTargetType1560(id)==='story')return wkStoryMemberOpen1560(wkRawById1555(id),raw);
            return true;
        });
        if(type==='useful'&&k==='crew'&&!spoilerAuditMode)return wkPublicCrew1558(raw,v);
        return v;
    }
    /* v1561: limited raw view for quiz photo questions. No private raw text in the quiz adapter. */
    window.__wkQuizPhotoRaw1561=function(rec){
        const raw=rec&&(rec.__wikiRaw||rec);if(!raw)return {};
        const result={__wikiFieldSpoilers:Array.isArray(raw.__wikiFieldSpoilers)?raw.__wikiFieldSpoilers.slice():[]};
        if(!wkRevealValue1555(raw,'person_link',true)||result.__wikiFieldSpoilers.includes('person_link'))return result;
        result.person_link=wkRevealValue1555(raw,'person_link',raw.person_link)||'';
        result.person_image_position=raw.person_image_position;result.person_image_position_x=raw.person_image_position_x;
        let ph=raw.arc_photos;try{if(typeof ph==='string')ph=JSON.parse(ph||'[]');}catch(e){ph=[];}
        result.arc_photos=Array.isArray(ph)&&!result.__wikiFieldSpoilers.includes('arc_photos')?ph.filter(x=>window.__wikiPhotoOpen(x)):[];
        return result;
    };
    window.__wkQuizFruitAllowed1561=function(f){const r=f&&(f.__wikiRaw||f);return !!r&&!wkPolicy1555(r).nonFruit&&!isRecordSpoilerActive(r,'fruit')&&!!f.name&&!/^(?:Неизвестная способность|Неизвестный плод)$/i.test(String(f.name).trim());};
    window.__wkQuizOwner1561=function(f,c){
        if(!f||!c||!window.__wkQuizFruitAllowed1561(f)||isRecordSpoilerActive(c,'character')||!wkLinkOpen1555(f.__wikiRaw||f,c.__wikiRaw||c))return false;
        const r=f.__wikiRaw||f,p=wkPolicy1555(r),ids=wkList(f.owner);
        if(Array.isArray(p.owners)||wkList(r.owner).length)return ids.includes(String(c.id));
        return [c.fruit_article_id,c.fruit2_article_id].includes(f.id);
    };
    window.__wkRevealField1555=function(rec,k,v){const raw=rec&&(rec.__wikiRaw||rec);return raw?wkRevealValue1555(raw,k,v):v;};
    function wkValidateReveal1555(text){
        if(!String(text||'').trim())return true;
        try{const p=JSON.parse(text);if(!p||typeof p!=='object'||Array.isArray(p))return false;
            const gate=g=>g&&[g.ch,g.ep].every(n=>n==null||n===''||(/^\d+$/.test(String(n))&&Number(n)>=0))&&(Number(g.ch)>0||Number(g.ep)>0);
            return (!p.holdLinks||Array.isArray(p.holdLinks)&&p.holdLinks.every(k=>typeof k==='string'))&&(!p.holdFields||Array.isArray(p.holdFields)&&p.holdFields.every(k=>typeof k==='string'))&&Object.values(p.fields||{}).every(g=>gate(g)&&(!g.stages||Array.isArray(g.stages)&&g.stages.every(gate)))&&Object.values(p.links||{}).every(gate)&&(!p.owners||Array.isArray(p.owners)&&p.owners.every(gate))&&(!p.status||Array.isArray(p.status)&&p.status.every(g=>gate(g)&&Array.isArray(g.hide)));
        }catch(e){return false;}
    }

    function installFieldMask(obj,type){
        if(!obj || obj.__wikiMaskInstalled) return obj;
        const raw={};
        Object.keys(obj).forEach(k=>{if(k!=='__wikiRaw' && k!=='__wikiMaskInstalled') raw[k]=obj[k];});
        Object.defineProperty(obj,'__wikiRaw',{value:raw,writable:true,configurable:true,enumerable:false});
        Object.defineProperty(obj,'__wikiMaskInstalled',{value:true,writable:true,configurable:true,enumerable:false});
        Object.defineProperty(obj,'__wikiType',{value:type||'',writable:true,configurable:true,enumerable:false});
        if(!Array.isArray(raw.__wikiFieldSpoilers)) raw.__wikiFieldSpoilers=[];
        Object.keys(raw).forEach(k=>{
            if(k==='__wikiSpoiler'||k==='__wikiFieldSpoilers') return;
            const swap=type==='character'?TS_SWAP[k]:null;
            const derive=type==='character'?WK_DERIVE[k]:type==='fruit'?(WK_FRUIT_DERIVE[k]||null):type==='useful'?(WK_USEFUL_DERIVE[k]||null):null;
            const isStatus=type==='character'&&k==='status';
            try { Object.defineProperty(obj,k,{enumerable:true,configurable:true,get(){let v;if(type==='character'&&WK_PH_KEYS[k]){const ph=wkLatestArcPhoto(raw,!!wkHistoricalMoment1560);if(ph){const pv=ph[WK_PH_KEYS[k]];if(!/^card_/.test(k)||pv)v=pv;}}if(v===undefined&&swap&&((k==='fruit_article_id'||k==='fruit2_article_id')?fruitReached(raw):tsReached(raw))){v=swap(raw);}if(v===undefined&&derive){v=derive(raw);}if(v===undefined)v=raw[k];v=isStatus?applyFruitStatus(obj,applyFutureStatus(raw,v)):(type==='character'&&FUT_TXT[k]?applyFutureText(raw,FUT_TXT[k],k==='nickname'?wkNickname1557(raw,v):v):v);return wkPublic1555(raw,k,v,type);},set(v){raw[k]=v;}}); } catch(e){}
        });
        return obj;
    }
    function normalizeRecord(type,record){
        const base={...schemas[type],...(record||{})};
        base.__wikiSpoiler=!!base.__wikiSpoiler;
        base.__wikiFieldSpoilers=Array.isArray(base.__wikiFieldSpoilers)?base.__wikiFieldSpoilers:[];
        if(type==='character') {
            if(typeof normalizeCharacterStatusText==='function') base.status=normalizeCharacterStatusText(base.status);
            const fillerValue=base.filler===true||base.filler===1||String(base.filler).trim().toLowerCase()==='true';
            if(fillerValue && numericThreshold(base.episode)>0) base.__wikiSpoiler=true;
        }
        if(Array.isArray(base.connect)){} else if(typeof base.connect==='string') base.connect=base.connect.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
        if(type==='story') {
            delete base.chapter_count;
            delete base.episode_count;
            base.ongoing = base.ongoing === true || base.ongoing === 1 || base.ongoing === 'true';
            base.chapters=cleanStoryRangeInput(base.chapters);
            base.episodes=cleanStoryRangeInput(base.episodes);
            if(!Array.isArray(base.characters)) base.characters=String(base.characters||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
        }
        return installFieldMask(base,type);
    }
    function allRecords(type){return collections[type].array;}
    /* v1562: reset only preview magnification, not framing, artwork, or game state. */
    function wkPreviewResetPatch1562(type,record){
        const keys={character:['person_image_zoom','person2_image_zoom'],story:['image_zoom','strip_zoom'],fruit:['image_zoom'],useful:['image_zoom'],card:['image_zoom']}[type]||[];
        const patch={};let n=0,invalid=0;
        const reset=v=>v!=null&&typeof v!=='boolean'&&String(v).trim()!==''&&Number(v)!==100;
        keys.forEach(k=>{const v=record[k];if(reset(v)){patch[k]=typeof v==='string'?'100':100;n++;}});
        ['hero_crop','map_crop','hz_crop'].forEach(k=>{const v=record[k];if(typeof v!=='string')return;const p=v.split(',');if(p.length===3&&p[2].trim()!==''&&Number.isFinite(Number(p[2]))&&Number(p[2])!==100){p[2]='100';patch[k]=p.join(',');n++;}});
        if(type==='character'&&record.arc_photos){
            const original=record.arc_photos;let rows;
            try{rows=typeof original==='string'?JSON.parse(original):original;if(!Array.isArray(rows))throw Error('photo rows');}
            catch(e){return {patch,n,invalid:1};}
            let changed=false;
            rows=rows.map(row=>{if(!row||typeof row!=='object'||Array.isArray(row))return row;const p={...row};['z','dz'].forEach(k=>{if(reset(p[k])){p[k]=typeof p[k]==='string'?'100':100;n++;changed=true;}});return p;});
            if(changed)patch.arc_photos=typeof original==='string'?JSON.stringify(rows):rows;
        }
        return {patch,n,invalid};
    }
    function wkResetAllPreviews1562(){
        if(typeof window.__wikiCanEdit!=='function'||!window.__wikiCanEdit()||window.__wkStale){alert('Сброс доступен только в актуальной версии редактора с подтверждёнными правами.');return;}
        if(document.querySelector('#wikiEditorDirtyState.dirty')){alert('Сначала сохрани текущую статью.');return;}
        try{if(window.WIKI_CLOUD_ENABLED){const state=window.__wkCloudSyncStatus?.()?.state,write=window.__wkArticleWriteStatus1242?.()?.state;if(state!=='ok'||localStorage.getItem('wkCloudPendingV1')||['pending','sending','verifying','unverified','error','superseded'].includes(write)){alert('Сначала дождись подтверждения предыдущих правок и полной загрузки Firebase. При ошибке открой диагностику или обнови страницу после сохранения резервной копии.');return;}}}catch(e){alert('Не удалось проверить состояние синхронизации. Ничего не изменено.');return;}
        const ops=[];let skipped=0;
        types.forEach(type=>allRecords(type).forEach(obj=>{const rec=serializeRecord(obj,type),r=wkPreviewResetPatch1562(type,rec);skipped+=r.invalid;if(r.n)ops.push({obj,patch:r.patch,n:r.n});}));
        if(!ops.length){alert('Все доступные превью уже имеют масштаб 100%.'+(skipped?' Не удалось прочитать списки фото: '+skipped+'.':''));return;}
        // Firestore allows at most 350 writes including history and metadata; leave margin.
        const batch=ops.slice(0,100),n=batch.reduce((a,b)=>a+b.n,0);
        if(!confirm('Сбросить приближение до 100%: '+n+' полей, '+batch.length+' статей/карточек? Всего осталось '+ops.length+' записей. Координаты и изображения сохранятся. Перед сбросом рекомендуется экспорт JSON.'))return;
        const undo=[];
        try{batch.forEach(op=>Object.entries(op.patch).forEach(([k,v])=>{undo.push([op.obj,k,rawValue(op.obj,k)]);op.obj[k]=v;}));if(!persist(false))throw Error('local save');}
        catch(e){undo.reverse().forEach(([obj,k,v])=>{obj[k]=v;});try{window.__wikiRawRecordClear?.();window.__wikiSpoilerMemoClear?.();}catch(_){}alert('Сброс не сохранён. Изменения в памяти отменены.');return;}
        try{refreshWiki();renderManagerList();renderEditorForm();}catch(e){console.warn('Preview reset UI:',e);}
        const rest=ops.length-batch.length;
        alert('Сброшено локально: '+n+' полей в '+batch.length+' записях.'+(window.WIKI_CLOUD_ENABLED?' Дождись подтверждения Firebase перед следующим нажатием.':'')+(rest?' Осталось '+rest+' записей — повтори после сохранения.':' Все найденные приближения сброшены.')+(skipped?' Непрочитанных списков фото: '+skipped+'.':''));
    }

    // Двусторонние связи: если A связана с B, то и B связана с A.
    const connectList=v=>Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
    function findAnyRecord(id){for(const t of Object.keys(collections)){const r=allRecords(t).find(x=>String(rawValue(x,'id'))===String(id));if(r)return {type:t,record:r};}return null;}
    function syncBackLinks(oldSelf,self,oldIds,newIds){
        oldIds=connectList(oldIds);newIds=connectList(newIds);let changed=0;
        newIds.forEach(id=>{if(id===self||id===oldSelf)return;const f=findAnyRecord(id);if(!f)return;const was=connectList(rawValue(f.record,'connect'));let c=was.map(x=>x===oldSelf?self:x);if(!c.includes(self))c.push(self);if(c.join(',')!==was.join(',')){f.record.connect=c;changed++;}});
        oldIds.filter(id=>!newIds.includes(id)).forEach(id=>{const f=findAnyRecord(id);if(!f)return;const was=connectList(rawValue(f.record,'connect'));const c=was.filter(x=>x!==self&&x!==oldSelf);if(c.length!==was.length){f.record.connect=c;changed++;}});
        return changed;
    }
    // «Не нужно» для подсказок «Возможно забыли» — хранится в самой статье.
    window.__wikiFilmOf=function(type,rec){
        if(!rec)return null;const isFilmArc=a=>{const m=rawValue(a,'movie');return m===true||m==='true'||String(rawValue(a,'saga')||'').trim()==='Полнометражные фильмы';};
        const arcById=id=>allRecords('story').find(a=>String(rawValue(a,'id'))===String(id));
        if(type==='story'&&isFilmArc(rec))return {id:String(rawValue(rec,'id')),name:String(rawValue(rec,'name'))};
        if(type!=='character'){const own=String(rawValue(rec,'movie_id')||'').trim();if(own){const a=arcById(own);return {id:own,name:a?String(rawValue(a,'name')):own};}}
        if(type==='story')return null;
        let charId='';
        if(type==='character')charId=String(rawValue(rec,'id'));
        else if(type==='reward')charId=String(rawValue(rec,'character_id')||'');
        else if(type==='fruit')charId=String(rawValue(rec,'owner')||'').split(/[,;]/)[0].trim();
        const ch=charId&&allRecords('character').find(c=>String(rawValue(c,'id'))===charId);
        const mid=ch?characterMovieId(ch,'character'):'';
        if(mid){const a=arcById(mid);return {id:mid,name:a?String(rawValue(a,'name')):mid};}
        if(['saga','saga_anime'].some(k=>String(rawValue(rec,k)||'').trim()==='Полнометражные фильмы'))return {id:'',name:'полнометражный фильм'};
        return null;
    };
    window.__wikiSetNotNeeded=function(type,id,keys){
        if(!collections[type])return false;const r=allRecords(type).find(x=>String(rawValue(x,'id'))===String(id));if(!r)return false;
        const v=(keys||[]).filter(Boolean).join(',');
        if(r.__wikiRaw&&Object.prototype.hasOwnProperty.call(r.__wikiRaw,'not_needed'))r.not_needed=v;else{try{Object.defineProperty(r,'not_needed',{value:v,writable:true,enumerable:true,configurable:true});}catch(e){r.not_needed=v;}}
        return persist(false);
    };
    window.__wikiMakeLinksMutual=function(){
        let changed=0;
        Object.keys(collections).forEach(t=>allRecords(t).forEach(r=>{const self=String(rawValue(r,'id'));connectList(rawValue(r,'connect')).forEach(id=>{if(id===self)return;const f=findAnyRecord(id);if(!f)return;const c=connectList(rawValue(f.record,'connect'));if(!c.includes(self)){c.push(self);f.record.connect=c;changed++;}});}));
        if(changed){persist(false);refreshWiki();try{renderManagerList();renderEditorForm();}catch(e){}}
        return changed;
    };
    
    function replaceArray(target,items){target.splice(0,target.length,...items);}
    function rebuildMaps(){
        Object.keys(characterMap).forEach(k=>delete characterMap[k]);
        characters.forEach(x=>characterMap[x.id]=x);
        Object.keys(usefulArticleMap).forEach(k=>delete usefulArticleMap[k]);
        usefulArticles.forEach(x=>usefulArticleMap[x.id]=x);
        Object.keys(fruitMap).forEach(k=>delete fruitMap[k]);
        fruits.forEach(x=>fruitMap[x.id]=x);
    }
    function snapshot(){
        let filmProgress=[];
        try {
            const storedFilms=localStorage.getItem('onePieceWikiFilmProgressV1');
            if(storedFilms!==null){const parsedFilms=JSON.parse(storedFilms);if(Array.isArray(parsedFilms))filmProgress=parsedFilms;}
            else if(Array.isArray(window.__wikiFilmProgress))filmProgress=window.__wikiFilmProgress;
        } catch(e) { if(Array.isArray(window.__wikiFilmProgress))filmProgress=window.__wikiFilmProgress; }
        const data={version:1,updatedAt:new Date().toISOString(),collections:{},accentSettings:{...accentSettings},rewardRankColors:{...rewardRankColors},spoilerProgress:{...spoilerProgress},filmProgress:[...new Set(filmProgress.map(String))]};
        types.forEach(t=>data.collections[t]=allRecords(t).map(x=>serializeRecord(x,t)));
        data.hiddenFruitIds=Array.from(hiddenFruitIds||[]);
        try { const custom = Array.isArray(window.__wikiCustomAchievements) ? window.__wikiCustomAchievements : JSON.parse(localStorage.getItem('onePieceWikiCustomAchievementsV1') || '[]'); data.customAchievements = Array.isArray(custom) ? custom : []; } catch(e) { data.customAchievements = Array.isArray(window.__wikiCustomAchievements) ? window.__wikiCustomAchievements : []; }
        try { const medalArt = JSON.parse(localStorage.getItem('onePieceWikiMedalArtV1') || 'null'); if (medalArt && typeof medalArt === 'object') data.medalArt = medalArt; } catch(e) {}
        try { const tops = JSON.parse(localStorage.getItem('onePieceWikiTopListsV1') || 'null') || window.__wikiTopLists; if (tops && typeof tops === 'object') data.topLists = tops; } catch(e) { if (window.__wikiTopLists) data.topLists = window.__wikiTopLists; }
        return data;
    }
    window.__wikiTakeSnapshot=function(){try{return snapshot();}catch(e){return null;}};
    // Быстрая правка прямо в статье: те же правила, что у «Сохранить» в редакторе (локально и в облако).
    window.__wikiQuickSave=function(type,id,changes){
        if ((typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit())||!types.includes(type)) return false;
        const obj=wikiArticleTarget1205(allRecords(type),id);if(!obj)return false;
        if(changes&&Object.prototype.hasOwnProperty.call(changes,'id')&&String(changes.id)!==String(id))return false;
        const next={...changes};
        if(type==='character'&&typeof next.status==='string'){
            const merged={...cleanRecord(obj),...next};
            let st=splitStatus(next.status).filter(x=>x!=='Анимация');
            if(['fruit_article_id','fruit2_article_id','ts_fruit_article_id'].some(k=>String(merged[k]??'').trim()))st=st.filter(x=>x!=='Фруктовик');
            if(typeof window.__wkHasFx==='function'&&window.__wkHasFx(merged))st.push('Анимация');
            next.status=st.join(', ');
        }
        const oldConnect=rawValue(obj,'connect');
        Object.keys(next).forEach(k=>{obj[k]=next[k];});
        if(Object.prototype.hasOwnProperty.call(next,'connect'))syncBackLinks(String(id),String(id),oldConnect,next.connect);
        const ok=persist(false);
        if(!(arguments[3]&&arguments[3].noRefresh)){try{refreshWiki();}catch(e){}}
        return ok;
    };
    // Пакетная правка (данные-патчи, подбор фото): одна запись в хранилище и одна отправка в облако на всё.
    window.__wikiBulkSave=function(ops){
        if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit())return 0;
        if(!Array.isArray(ops))return 0;
        let n=0;
        (ops||[]).forEach(op=>{
            if(!op||!types.includes(op.type)||!wikiArticleId1205(op.id))return;
            const matches=allRecords(op.type).filter(x=>String(rawValue(x,'id'))===String(op.id));
            if(matches.length>1)return;
            const obj=matches[0];
            if(op.changes&&Object.prototype.hasOwnProperty.call(op.changes,'id')&&String(op.changes.id)!==String(op.id))return;
            if(!obj&&(wikiEditorIdConflict1206(allRecords(op.type),null,op.id)||types.some(t=>allRecords(t).some(x=>String(rawValue(x,'id'))===String(op.id)))))return;
            if(!obj){
                if(!op.create)return;
                const rec=normalizeRecord(op.type,{...op.create,id:String(op.id),__wikiCreatedAt:op.create.__wikiCreatedAt||new Date().toISOString()});
                collections[op.type].array.push(rec);
                syncBackLinks(String(op.id),String(op.id),[],rawValue(rec,'connect'));
                n++;return;
            }
            const ch=op.changes||{};if(!Object.keys(ch).length)return;
            const oldConnect=rawValue(obj,'connect');
            Object.keys(ch).forEach(k=>{obj[k]=ch[k];});
            if(Object.prototype.hasOwnProperty.call(ch,'connect'))syncBackLinks(String(op.id),String(op.id),oldConnect,ch.connect);
            n++;
        });
        if(!n)return 0;
        try{if(window.__wikiStripManualFruitStatus)window.__wikiStripManualFruitStatus();}catch(e){}
        const saved1206=persist(false);
        try{refreshWiki();}catch(e){}
        if(!saved1206)return 0;
        try{const ov=document.getElementById('wikiEditorOverlay');if(ov&&ov.classList.contains('open'))renderManagerList();}catch(e){}
        return n;
    };
    // Результат кэшируется на 250 мс: его просят сотни раз за проход (кадр фото, цвет, эффекты каждой карточки).
    let rawRecCache=new Map(),rawRecAt=0,rawRecIdx=new Map(),rawRecLive=0,rawRecTimer1121=0;
    window.__wikiRawRecordClear=()=>{clearTimeout(rawRecTimer1121);rawRecTimer1121=0;rawRecCache=new Map();rawRecIdx=new Map();rawRecAt=0;rawRecLive=0;};
    window.__wikiRawRecord=function(type,id){
      const now=Date.now();if(!rawRecLive||now-rawRecAt>=250){window.__wikiRawRecordClear();rawRecAt=now;rawRecLive=1;const batch=rawRecCache;rawRecTimer1121=setTimeout(()=>{if(rawRecCache===batch)window.__wikiRawRecordClear();},250);}
      const key=type+'\u0001'+id;if(rawRecCache.has(key))return rawRecCache.get(key);
      const list=allRecords(type);let ix=rawRecIdx.get(type);
      if(!ix||ix.list!==list||ix.n!==list.length){ix={list,n:list.length,m:new Map()};list.forEach(x=>{const k=String(rawValue(x,'id'));if(!ix.m.has(k))ix.m.set(k,x);});rawRecIdx.set(type,ix);}
      const obj=ix.m.get(String(id));const v=obj?cleanRecord(obj):null;rawRecCache.set(key,v);return v;};
    function persist(showMessage=false){
        try{window.__wikiRawRecordClear();}catch(e){}
        try{window.__wikiSpoilerMemoClear();}catch(e){}
        try {
            localStorage.setItem(STORAGE_KEY,JSON.stringify(snapshot()));
            lastSaveError='';
            const status=document.getElementById('wikiEditorSaveStatus');
            if(status){status.textContent=window.WIKI_CLOUD_ENABLED?'Сохранено локально · ожидает Firebase':'Сохранено локально';status.className='wiki-editor-save-status'+(window.WIKI_CLOUD_ENABLED?'':' success');try{window.__wkPaintArticleWrite1242?.();}catch(e){console.warn('Статус сохранения:',e);}}
            if(showMessage) alert('Изменения сохранены в хранилище этого браузера. Для резервной копии используй «Экспорт JSON».');
            return true;
        } catch(e) {
            lastSaveError=String(e);
            const status=document.getElementById('wikiEditorSaveStatus');
            if(status){status.textContent='Не удалось сохранить: '+String(e);status.className='wiki-editor-save-status error';}
            if(showMessage) alert('Не удалось сохранить данные в браузере. Сделай экспорт JSON.\n'+String(e));
            return false;
        }
    }
    function restoreSaved(){
        // Read the portable payload first. The page must remain usable even in
        // Android/content:// viewers where localStorage access can throw.
        let embeddedRaw = '';
        let embeddedData = null;
        try {
            const embedded = document.getElementById('wikiEmbeddedBackup');
            embeddedRaw = embedded ? String(embedded.textContent || '').trim() : '';
            if (embeddedRaw) embeddedData = JSON.parse(embeddedRaw);
        } catch (e) {
            console.warn('Не удалось прочитать встроенную резервную копию Wiki:', e);
            embeddedRaw = '';
            embeddedData = null;
        }
        // Облачный режим: статьи из облака (кэш последней загрузки) заменяют встроенную копию.
        // Личные данные (прогресс, фильмы, топы) в облачной копии отсутствуют и здесь не трогаются.
        try {
            if (window.WIKI_CLOUD_ENABLED) {
                const cloudCache = JSON.parse(localStorage.getItem('wkCloudContentV1') || 'null');
                if (cloudCache && cloudCache.data && cloudCache.data.collections) {
                    embeddedData = cloudCache.data;
                    embeddedRaw = JSON.stringify(cloudCache.data);
                }
            }
        } catch (e) {}

        const embeddedStamp = embeddedData && embeddedData.updatedAt ? String(embeddedData.updatedAt) : '';
        // Each exported HTML gets its own localStorage marker. Telegram/Android content://
        // viewers may share localStorage between different exported files; a single global
        // marker can incorrectly make an older file's accent settings override this file.
        // A timestamp alone is not a reliable identity for a portable HTML file:
        // older exports can share browser storage with this one, and timestamp-based
        // markers can accidentally make stale accent settings look current. Include a
        // fingerprint of the actual embedded payload in the marker namespace.
        function fingerprintPortablePayload(source) {
            const input = String(source || '');
            let h1 = 2166136261;
            let h2 = 2246822519;
            for (let i = 0; i < input.length; i++) {
                const code = input.charCodeAt(i);
                h1 = Math.imul(h1 ^ code, 16777619);
                h2 = Math.imul(h2 ^ (code + (i & 255)), 3266489917);
            }
            return input.length.toString(36) + '-' + (h1 >>> 0).toString(36) + '-' + (h2 >>> 0).toString(36);
        }
        const portableBaseId = String(
            document.documentElement.getAttribute('data-wiki-portable-id') || embeddedStamp || 'legacy'
        );
        const portableSnapshotId = portableBaseId + ':' + fingerprintPortablePayload(embeddedRaw || embeddedStamp);
        const markerKey = 'onePieceWikiEmbeddedBackupImportedV5:' + portableSnapshotId;
        let storedRaw = null;
        let storedData = null;
        let marker = null;
        let storageAvailable = true;
        try {
            storedRaw = localStorage.getItem(STORAGE_KEY);
            marker = localStorage.getItem(markerKey);
            if (storedRaw) {
                try { storedData = JSON.parse(storedRaw); }
                catch (parseError) { storedData = null; }
            }
        } catch (e) {
            storageAvailable = false;
            console.warn('localStorage недоступен; будут использованы данные, встроенные в HTML.', e);
        }

        // Compare actual content, not only a marker: browsers may retain an old
        // localStorage snapshot (e.g. 81 characters) while opening a portable HTML
        // file that embeds a newer snapshot (e.g. 85). The embedded copy must win
        // whenever the datasets differ. Ignore object-key order and updatedAt.
        function canonical(value) {
            if (Array.isArray(value)) return value.map(canonical);
            if (value && typeof value === 'object') {
                const out = {};
                Object.keys(value).sort().forEach(k => { if (value[k] === '' && k.indexOf('at_') === 0) return; out[k] = canonical(value[k]); });
                return out;
            }
            return value;
        }
        function payloadSignature(data) {
            if (!data || !data.collections) return '';
            return JSON.stringify(canonical({
                collections: data.collections,
                hiddenFruitIds: Array.isArray(data.hiddenFruitIds) ? [...data.hiddenFruitIds].sort() : [],
                accentSettings: data.accentSettings && typeof data.accentSettings === 'object' ? data.accentSettings : {},
                rewardRankColors: data.rewardRankColors && typeof data.rewardRankColors === 'object' ? data.rewardRankColors : {},
                spoilerProgress: normalizeSpoilerProgress(data.spoilerProgress || {}),
                filmProgress: Array.isArray(data.filmProgress) ? [...data.filmProgress].map(String).sort() : [],
                customAchievements: Array.isArray(data.customAchievements) ? data.customAchievements : []
            }));
        }
        const contentMismatch = !!(embeddedData && embeddedData.collections && storedData && storedData.collections &&
            payloadSignature(embeddedData) !== payloadSignature(storedData));
        const isBakedPortable = document.documentElement.getAttribute('data-wiki-portable-baked') === 'true';
        // Правки, сделанные в этом браузере ПОСЛЕ времени выгрузки файла, переживают замену файла на новую версию
        // (раньше новая версия файла затирала их данными из встроенной копии).
        // Prefer the embedded data on first open, or if localStorage belongs to a
        // different HTML snapshot. But when this exact snapshot was previously
        // opened here and localStorage is newer, preserve edits made since that open.
        const storedUpdatedAt = storedData ? Date.parse(String(storedData.updatedAt || '')) : NaN;
        const embeddedUpdatedAt = embeddedData ? Date.parse(String(embeddedData.updatedAt || '')) : NaN;
        const newerLocalEditsForThisSnapshot = !!(
            embeddedData && embeddedData.collections && storedData && storedData.collections &&
            contentMismatch &&
            Number.isFinite(storedUpdatedAt) && Number.isFinite(embeddedUpdatedAt) &&
            storedUpdatedAt > embeddedUpdatedAt
        );
        let cloudPending = false, foreignDraft1245 = false;
        try {
            const marker = JSON.parse(localStorage.getItem('wkArticleDraftOwner1245') || 'null');
            const session = JSON.parse(localStorage.getItem('wkCloudSessionV1') || 'null');
            foreignDraft1245 = !!(window.WIKI_CLOUD_ENABLED && marker && (!session || marker.uid !== session.uid));
            cloudPending = !!(window.WIKI_CLOUD_ENABLED && !foreignDraft1245 && localStorage.getItem('wkCloudPendingV1') && storedData && storedData.collections);
        } catch (e) {}
        const useEmbedded = !cloudPending && !!(embeddedData && embeddedData.collections &&
            (foreignDraft1245 || !storageAvailable || !embeddedStamp || !storedRaw || !storedData ||
             (!newerLocalEditsForThisSnapshot && (marker !== portableSnapshotId || isBakedPortable || contentMismatch))));
        const raw = embeddedData && embeddedData.collections
            ? (useEmbedded ? embeddedRaw : (storageAvailable ? storedRaw : embeddedRaw))
            : (isBakedPortable ? null : (storageAvailable ? storedRaw : null));
        if (!raw) return;

        try {
            const saved = JSON.parse(raw);
            if (!saved || !saved.collections) return;
            if((useEmbedded || !hasLocalSpoilerProgress) && saved.spoilerProgress && typeof saved.spoilerProgress==='object'){
                spoilerProgress=normalizeSpoilerProgress(saved.spoilerProgress);try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(_e){}
                try{localStorage.setItem(SPOILER_PROGRESS_KEY,JSON.stringify(spoilerProgress));hasLocalSpoilerProgress=true;}catch(e){}
            }
            if(Array.isArray(saved.filmProgress)){
                const restoredFilms=[...new Set(saved.filmProgress.map(String))];
                try{window.__wikiFilmProgress=restoredFilms;}catch(e){}
                try{localStorage.setItem('onePieceWikiFilmProgressV1',JSON.stringify(restoredFilms));}catch(e){}
            }
            // Always synchronize the restored progress with the shared runtime state.
            // Portable HTML may be opened on Android/content:// where localStorage is unavailable;
            // in that case the embedded backup is the only durable source of the saved progress.
            try{window.__wikiSpoilerProgress={chapter:spoilerProgress.chapter,episode:spoilerProgress.episode};window.dispatchEvent(new CustomEvent('wiki:spoiler-progress-restored',{detail:{chapter:spoilerProgress.chapter,episode:spoilerProgress.episode}}));}catch(e){}
            types.forEach(t => {
                if (Array.isArray(saved.collections[t])) {
                    replaceArray(collections[t].array, saved.collections[t].map(x => normalizeRecord(t, x)));
                } else {
                    replaceArray(collections[t].array, collections[t].array.map(x => normalizeRecord(t, serializeRecord(x, t))));
                }
            });
            if (Array.isArray(saved.hiddenFruitIds)) {
                hiddenFruitIds.clear();
                saved.hiddenFruitIds.forEach(x => hiddenFruitIds.add(x));
            }
            if (Array.isArray(saved.customAchievements)) {
                window.__wikiCustomAchievements = saved.customAchievements;
                try { localStorage.setItem('onePieceWikiCustomAchievementsV1', JSON.stringify(saved.customAchievements)); } catch(e) {}
            }
            if (saved.medalArt && typeof saved.medalArt === 'object') {
                try { localStorage.setItem('onePieceWikiMedalArtV1', JSON.stringify(saved.medalArt)); } catch(e) {}
            }
            // Топы Димы и Жени: побеждает более свежая версия (встроенная в файл или сохранённая в браузере).
            if (saved.topLists && typeof saved.topLists === 'object') {
                try {
                    const localTops = JSON.parse(localStorage.getItem('onePieceWikiTopListsV1') || 'null');
                    const newer = !localTops || String(saved.topLists.updatedAt || '') > String(localTops.updatedAt || '');
                    if (newer) { window.__wikiTopLists = saved.topLists; localStorage.setItem('onePieceWikiTopListsV1', JSON.stringify(saved.topLists)); }
                } catch(e) { window.__wikiTopLists = saved.topLists; }
                try { window.dispatchEvent(new CustomEvent('wiki:top-lists-restored')); } catch(e) {}
            }
            if (saved.accentSettings && typeof saved.accentSettings === 'object') {
                // Для переносного HTML встроенная палитра должна выигрывать при первом открытии
                // или если localStorage относится к другой копии файла. Но если этот же файл уже
                // открывали и локальный снимок новее, сохраняем изменения редактора, а не затираем их.
                const portablePalette = isBakedPortable && useEmbedded && embeddedData && embeddedData.accentSettings && typeof embeddedData.accentSettings === 'object'
                    ? embeddedData.accentSettings : null;
                accentSettings = { ...(portablePalette || saved.accentSettings) };
                try { localStorage.setItem(ACCENT_KEY, JSON.stringify(accentSettings)); } catch (e) {}
            }
            // Тот же принцип приоритета действует для цветов мест в списке наград.
            const embeddedRewardColors = embeddedData && embeddedData.rewardRankColors && typeof embeddedData.rewardRankColors === 'object'
                ? embeddedData.rewardRankColors : window.__wikiPortableRewardRankColors;
            if (isBakedPortable && useEmbedded && embeddedRewardColors && typeof embeddedRewardColors === 'object') {
                rewardRankColors = { ...DEFAULT_REWARD_RANK_COLORS, ...embeddedRewardColors };
                try { localStorage.setItem(REWARD_RANK_COLOR_KEY, JSON.stringify(rewardRankColors)); } catch (e) {}
            } else if (saved.rewardRankColors && typeof saved.rewardRankColors === 'object') {
                rewardRankColors = { ...DEFAULT_REWARD_RANK_COLORS, ...saved.rewardRankColors };
                try { localStorage.setItem(REWARD_RANK_COLOR_KEY, JSON.stringify(rewardRankColors)); } catch (e) {}
            } else if (isBakedPortable && embeddedRewardColors && typeof embeddedRewardColors === 'object') {
                rewardRankColors = { ...DEFAULT_REWARD_RANK_COLORS, ...embeddedRewardColors };
                try { localStorage.setItem(REWARD_RANK_COLOR_KEY, JSON.stringify(rewardRankColors)); } catch (e) {}
            }
            if (useEmbedded && storageAvailable && !foreignDraft1245) {
                // Cache the exact embedded snapshot. Calling persist(false) here would
                // assign a fresh updatedAt to an unchanged import; the next launch could
                // mistake that automatic cache for newer user edits and restore stale colors.
                // The content hash makes the marker unique to this exact export.
                try {
                    localStorage.setItem(STORAGE_KEY, embeddedRaw);
                    localStorage.setItem(markerKey, portableSnapshotId || embeddedStamp || 'embedded');
                } catch (e) {
                    console.warn('Не удалось закэшировать встроенную резервную копию Wiki:', e);
                }
            }
            window.__wikiPortableLoadInfo = {
                source: useEmbedded ? 'embedded' : 'localStorage',
                embeddedCountMismatchResolved: !!(useEmbedded && contentMismatch),
                snapshotFingerprint: fingerprintPortablePayload(embeddedRaw || embeddedStamp),
                accentSource: useEmbedded ? 'embedded' : 'localStorage',
                accentForMovieSaga: (accentSettings && accentSettings['saga::Полнометражные фильмы']) || null,
                counts: Object.fromEntries(types.map(t => [t, allRecords(t).length]))
            };
        } catch (e) {
            console.warn('Не удалось применить данные Wiki:', e);
        }
    }
    function refreshWiki(){
        rebuildMaps();
        try { applyCharacterSearch(false); } catch(e){}
        try { applyStorySearch(); } catch(e){}
        try { applyRewardFilters(); } catch(e){}
        try { applyFruitFilter(); } catch(e){}
        try { renderUsefulList(); } catch(e){}
        try { renderFavoritesList(); } catch(e){}
        try { renderRecentVisits(); } catch(e){}
        try { renderFruitStats(); } catch(e){}
        try { renderRelated && appArticleState && renderRelated(appArticleState.type,appArticleState.id); } catch(e){}
        try { renderGlobalSearchResults(document.getElementById('globalSearchInput')?.value||''); } catch(e){}
        try { renderGlobalSearchResults(document.getElementById('cabinGlobalSearchInput')?.value||'','cabinGlobalSearchResults'); } catch(e){}
        try { renderWikiStats(); } catch(e){}
        try { window.__wkRefreshPublic1560?.(); } catch(e){}
        try { queueMicrotask(()=>{window.__wkQuizRefresh1561?.();window.__wkJournalRefresh1561?.();}); } catch(e){}
    }
    // Some legacy catalog renderers temporarily filter the source arrays. Always restore the full collections after refreshing the public wiki so spoiler-marked articles remain available in the editor and spoiler manager.
    const baseRefreshWikiKeepRecords = refreshWiki;
    refreshWiki = function(){
        const snapshots = Object.fromEntries(types.map(t => [t, allRecords(t).slice()]));
        try { return baseRefreshWikiKeepRecords(); }
        finally {
            types.forEach(t => replaceArray(collections[t].array, snapshots[t]));
            rebuildMaps();
            syncPhotoArcs1243();
        }
    };
    function escapeHTMLLocal(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
    function getTitle(type,obj){if(type==='reward'){const c=characterMap[rawValue(obj,'character_id')];return (c?rawValue(c,'name')+' — ':'')+'Награда '+String(rawValue(obj,'reward')||'');}return rawValue(obj,'name')||rawValue(obj,'nickname')||rawValue(obj,'id')||'(без названия)';}
    function fieldText(value){
        if(Array.isArray(value)) return value.join(', ');
        if(value===null||value===undefined) return '';
        return String(value);
    }
    function openManager(type){
        if (typeof window.__wikiCanEdit === "function" && !window.__wikiCanEdit()) { if (typeof window.__wikiNoEditNotice === "function") window.__wikiNoEditNotice(); return; }
        // Если редактор вызван во время чтения статьи, сразу открываем именно её.
        // Проверяем, что статья действительно сейчас видима, чтобы не использовать
        // устаревший appArticleState после возврата к списку.
        const articleTypeMap = { character: 'character', story: 'story', fruit: 'fruit', useful: 'useful' };
        const state = (typeof appArticleState !== 'undefined' && appArticleState) ? appArticleState : null;
        const visibleArticleId = state && articleTypeMap[state.type]
            ? document.getElementById(state.type === 'character' ? 'characterArticle' : state.type === 'story' ? 'storyArticle' : state.type === 'fruit' ? 'fruitArticle' : 'usefulArticle')
            : null;
        const isReadingArticle = !!(state && articleTypeMap[state.type] && state.id != null && visibleArticleId && getComputedStyle(visibleArticleId).display !== 'none');
        if(isReadingArticle){
            activeType = articleTypeMap[state.type];
            editingId = String(state.id);
            managerSpoilerMode = false;
            settingsMode = false;
            managerQuery = '';
        } else {
            // Если открыта не статья, выбираем раздел редактора по активной вкладке вики.
            // Явно переданный type сохраняет приоритет для вызовов из других частей кода.
            const tabTypeMap = { characters: 'character', story: 'story', rewards: 'reward', fruits: 'fruit', useful: 'useful' };
            const currentWikiTab = document.body?.dataset?.activeTab || '';
            const preferredType = (type !== undefined && collections[type]) ? type : tabTypeMap[currentWikiTab];
            activeType = collections[preferredType] ? preferredType : 'character';
            editingId = null;
            managerSpoilerMode = false;
            settingsMode = false;
            managerQuery = '';
        }
        if(!document.getElementById('wikiEditorOverlay')) buildModal();
        document.getElementById('wikiEditorOverlay').classList.add('open');
        document.body.classList.add('wiki-editor-open');
        renderManager();
    }
    function closeManager(){
        const host=document.getElementById('wikiEditorForm');
        const obj=allRecords(activeType).find(x=>String(rawValue(x,'id'))===String(editingId));
        const hasForm=!!host?.querySelector('[data-field="id"]');
        let changed=false;
        if(hasForm&&obj){
            for(const el of host.querySelectorAll('[data-field]')){
                const k=el.dataset.field; if(!k)continue;
                const current=el.type==='checkbox'?String(el.checked):(el.multiple?Array.from(el.selectedOptions).map(o=>o.value).join(','):String(el.value??''));
                let original=fieldText(rawValue(obj,k));if(Array.isArray(rawValue(obj,k)))original=rawValue(obj,k).join(',');
                if(host.__wkBase&&String(host.__wkBaseId)===String(editingId)&&Object.prototype.hasOwnProperty.call(host.__wkBase,k))original=host.__wkBase[k];
                if(current!==original){changed=true;break;}
            }
            
        }
        if(changed||host?.querySelector('#wikiEditorDirtyState.dirty')){showEditorClose1265();return;}
        finishEditorClose1265();
    }
    function finishEditorClose1265(){
        document.getElementById('wikiEditorOverlay')?.classList.remove('open');
        document.body.classList.remove('wiki-editor-open');editingId=null;
        try{renderManager();}catch(e){console.warn('Закрытие редактора:',e);}
    }
    function editorFormBackup1265(){
        const host=document.getElementById('wikiEditorForm');if(!host?.querySelector('[data-field="id"]'))throw Error('Форма статьи не найдена');
        const fields=Object.create(null),fieldSpoilers=[];
        host.querySelectorAll('[data-field],[data-wk-hold]').forEach(el=>{const k=el.dataset.field||el.dataset.wkHold;if(k)fields[k]=el.type==='checkbox'?el.checked:el.multiple?Array.from(el.selectedOptions).map(o=>o.value):String(el.value??'');});
        host.querySelectorAll('[data-field-spoiler]:checked').forEach(el=>fieldSpoilers.push(el.dataset.fieldSpoiler));
        let photos=null;const box=host.querySelector('.wk-ap-ed');if(box?.__wkAp)photos=box.__wkAp.list();
        const look=host.__wkLook;if(look&&look.id!=null&&look.main){for(const [k,v] of [['card_style','cs'],['card_fx','fx'],['card_shine','amb']])fields[k]=look.main[v]||'';}
        const data={format:'one-piece-editor-form-1265',type:activeType,id:String(editingId),at:new Date().toISOString(),fields,photoRows:photos,fieldSpoilers,articleSpoiler:!!host.querySelector('#wikiArticleSpoiler')?.checked};
        downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}),'one_piece_unsaved_article_'+String(editingId||'draft').replace(/[^a-zA-Z0-9_-]/g,'_')+'.json');
        return true;
    }
    function showEditorClose1265(){
        const existing=document.getElementById('wkEditorClose1265');if(existing)return;
        const dialog=document.createElement('dialog');dialog.id='wkEditorClose1265';dialog.style.cssText='width:min(440px,90vw);max-height:85vh;overflow:auto;padding:20px;border:1px solid #64748b;border-radius:14px;background:#161e2e;color:#fff;z-index:2147483647';
        dialog.innerHTML='<h3 style="margin:0 0 10px">Есть несохранённые изменения</h3><p>Можно сохранить статью, продолжить редактирование, скачать копию текущей формы или выйти без сохранения.</p><div style="display:grid;gap:8px"><button type="button" class="wiki-editor-btn primary" data-choice="save">Сохранить и закрыть</button><button type="button" class="wiki-editor-btn" data-choice="keep">Продолжить редактирование</button><button type="button" class="wiki-editor-btn" data-choice="backup">Скачать черновик JSON</button><button type="button" class="wiki-editor-btn danger" data-choice="discard">Выйти без сохранения</button></div><p data-close-msg role="status" style="font-size:13px;line-height:1.5"></p>';
        const close=()=>{if(dialog.open)dialog.close();dialog.remove();};dialog.addEventListener('close',()=>dialog.remove());
        dialog.addEventListener('click',e=>{const b=e.target.closest('[data-choice]');if(!b)return;const choice=b.dataset.choice;
            if(choice==='keep'){close();return;}
            if(choice==='backup'){try{editorFormBackup1265();dialog.querySelector('[data-close-msg]').textContent='Черновик подготовлен для скачивания. Проверь файл перед выходом.';}catch(err){dialog.querySelector('[data-close-msg]').textContent='Не удалось создать черновик. Форма не закрыта.';}return;}
            if(choice==='discard'){if(confirm('Выйти без сохранения текущих изменений формы? Уже отправленные правки не отменяются.')){close();finishEditorClose1265();}return;}
            close();if(saveEditorForm())finishEditorClose1265();
        });document.body.append(dialog);dialog.showModal();
    }
    // Скрытый вход в редактор: Ctrl+Shift+F10. Кнопка запуска в интерфейсе не создаётся.
    document.addEventListener('keydown',function(event){
        if(event.ctrlKey && event.shiftKey && !event.altKey && event.key==='F10'){
            event.preventDefault();
            event.stopPropagation();
            const overlay=document.getElementById('wikiEditorOverlay');
            if(overlay && overlay.classList.contains('open')) return;
            openManager();
        }
    },true);
    function buildModal(){
        const style=document.createElement('style');
        style.textContent=`
        .wiki-editor-overlay{display:none;position:fixed;inset:0;z-index:10000;background:rgba(2,6,23,.82);backdrop-filter:none;padding:20px;overflow:auto;color:#e5e7eb;overscroll-behavior:contain}
        .wiki-editor-overlay.open{display:block}.wiki-editor-panel{max-width:1100px;min-height:70vh;margin:2vh auto;background:#111827;border:1px solid #374151;border-radius:16px;box-shadow:0 25px 80px #0008;overflow:hidden}
        .wiki-editor-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:#0b1120;border-bottom:1px solid #374151}
        .wiki-editor-head h2{font-size:19px;margin:0}.wiki-editor-actions,.wiki-editor-tabs{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .wiki-editor-btn{border:1px solid #475569;background:#1f2937;color:#e5e7eb;border-radius:9px;padding:9px 12px;cursor:pointer;font:inherit}.wiki-editor-btn:hover{border-color:#d8b45a}.wiki-editor-btn.primary{background:#d8b45a;color:#111827;border-color:#d8b45a;font-weight:700}.wiki-editor-btn.danger{border-color:#7f1d1d;color:#fecaca}
        .wiki-editor-body{display:grid;grid-template-columns:minmax(260px, .85fr) minmax(350px,1.4fr);gap:0;min-height:60vh}.wiki-editor-sidebar{padding:16px;border-right:1px solid #374151;min-width:0}.wiki-editor-main{padding:18px;min-width:0}
        .wiki-editor-tabs{margin-bottom:12px}.wiki-editor-tab{padding:8px 10px;border:1px solid #374151;background:#1f2937;color:#cbd5e1;border-radius:8px;cursor:pointer}.wiki-editor-tab.active{border-color:#d8b45a;color:#ffe29a;background:#332c1d}
        .wiki-editor-search,.wiki-editor-field input,.wiki-editor-field textarea,.wiki-editor-field select{width:100%;box-sizing:border-box;background:#0f172a;color:#f8fafc;border:1px solid #374151;border-radius:8px;padding:10px 11px;font:inherit}.wiki-editor-search{margin-bottom:12px}.wiki-editor-list{display:flex;flex-direction:column;gap:7px;max-height:55vh;overflow:auto}.wiki-editor-record{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;border:1px solid #334155;background:#1f2937;border-radius:9px;text-align:left;color:#e5e7eb;cursor:pointer}.wiki-editor-record.active{border-color:#d8b45a;background:#332c1d}.wiki-editor-record small{display:block;color:#94a3b8;margin-top:3px}.wiki-editor-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.wiki-editor-field{min-width:0;display:flex;flex-direction:column;gap:6px}.wiki-editor-field.full{grid-column:1/-1}.wiki-editor-field label{font-size:13px;color:#cbd5e1}.wiki-editor-field textarea{min-height:85px;resize:vertical}.wiki-editor-spoiler{display:flex;align-items:center;gap:7px;color:#fbbf24;font-size:12px}.wiki-editor-spoiler input{width:auto}.wiki-editor-global-spoiler{margin:14px 0;padding:12px;border:1px solid #854d0e;background:#42200655;border-radius:9px;display:flex;gap:9px;align-items:center}.wiki-editor-footer{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid #374151}.wiki-editor-field select{width:100%;min-height:40px;border:1px solid #475569;border-radius:9px;background:#0b1220;color:#e5e7eb;padding:9px 10px;font:inherit;outline:none}.wiki-editor-field select[multiple]{min-height:150px}.wiki-editor-hint{display:block;color:#94a3b8;font-size:12px;line-height:1.4;margin-top:5px}.wiki-editor-save-status{font-size:12px;color:#94a3b8}.wiki-editor-save-status.success{color:#86efac}.wiki-editor-save-status.error{color:#fca5a5}.wiki-editor-empty{padding:20px;text-align:center;color:#94a3b8}.wiki-editor-warning{color:#fbbf24;font-size:12px;line-height:1.5;margin-top:10px}
        @media(max-width:760px){.wiki-editor-overlay{padding:8px}.wiki-editor-panel{margin:0 auto}.wiki-editor-body{grid-template-columns:1fr}.wiki-editor-sidebar{border-right:0;border-bottom:1px solid #374151}.wiki-editor-list{max-height:28vh}.wiki-editor-fields{grid-template-columns:1fr}.wiki-editor-field.full{grid-column:auto}.wiki-editor-head{align-items:flex-start;flex-direction:column}}
        `;
        /* Редизайн формы: разделы, понятная иерархия, стабильная панель сохранения. */
        style.textContent += `
        .wiki-editor-overlay{padding:clamp(8px,2vh,20px);background:rgba(2,6,23,.84)}
        .wiki-editor-panel{max-width:1360px;height:min(95vh,1080px);min-height:600px;margin:0 auto;display:flex;flex-direction:column;background:linear-gradient(145deg,#111827 0%,#0e1625 100%);border-color:#3b4960;border-radius:18px;box-shadow:0 30px 100px #000a}
        .wiki-editor-head{flex:0 0 auto;padding:15px 20px;background:linear-gradient(110deg,#0b1120,#151d2d);border-bottom-color:#334155}
        .wiki-editor-head h2{font-size:18px;letter-spacing:.01em}
        .wiki-editor-body{flex:1;min-height:0;overflow:hidden;grid-template-columns:minmax(260px,.72fr) minmax(420px,1.55fr)}
        .wiki-editor-sidebar{min-height:0;overflow:auto;background:rgba(7,13,25,.28);border-right-color:#334155;padding:15px}
        .wiki-editor-main{min-height:0;overflow:auto;overscroll-behavior:contain;padding:18px clamp(16px,2vw,28px) 22px;scrollbar-gutter:stable}
        .wiki-editor-search{margin:3px 0 12px;min-height:43px}
        .wiki-editor-tab{transition:background .15s,border-color .15s,transform .15s}.wiki-editor-tab:hover{border-color:#6b7280;background:#263449}
        .wiki-editor-record{padding:11px 12px;background:linear-gradient(120deg,#202b3c,#1a2433);border-color:#344357;transition:border-color .15s,background .15s,transform .15s}
        .wiki-editor-record:hover{border-color:#64748b;transform:translateY(-1px)}.wiki-editor-record.active{background:linear-gradient(120deg,#37311f,#242a35);border-color:#d8b45a;box-shadow:inset 3px 0 #d8b45a}
        .wiki-editor-form-title{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:4px 0 16px;margin-bottom:14px;border-bottom:1px solid #334155}
        .wiki-editor-form-title h3{margin:3px 0 6px!important;font-size:22px!important;line-height:1.25;letter-spacing:-.025em}
        .wiki-editor-kicker{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:none;color:#d8b45a}
        .wiki-editor-meta{font-size:12px;color:#94a3b8}.wiki-editor-meta code{background:#0b1220;border:1px solid #334155;border-radius:5px;padding:2px 6px;color:#cbd5e1}
        .wiki-editor-unsaved-state{flex:0 0 auto;font-size:12px;padding:6px 9px;border-radius:999px;border:1px solid #334155;color:#94a3b8;background:#0b1220;white-space:nowrap}
        .wiki-editor-unsaved-state.clean{color:#86efac;border-color:#285d48;background:#0b241c}.wiki-editor-unsaved-state.dirty{color:#fcd34d;border-color:#8a6525;background:#352811}
        .wiki-editor-global-spoiler{margin:0 0 16px;padding:12px 14px;border-color:#765a27;background:linear-gradient(100deg,#4a351a55,#31261533);align-items:flex-start}
        .wiki-editor-global-spoiler-icon{font-size:18px;line-height:1.25}.wiki-editor-global-spoiler>input{margin:3px 0 0;accent-color:#d8b45a}.wiki-editor-global-spoiler>span:last-child{display:flex;flex-direction:column;gap:3px}.wiki-editor-global-spoiler small{font-size:12px;color:#c3b49a;line-height:1.45}
        .wiki-editor-layout{display:flex;flex-direction:column;gap:14px}

        .wiki-image-preview-tools{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:2px}
        .wiki-image-preview-toggle{padding:7px 10px;font-size:12px}
        .wiki-image-preview-status{font-size:12px;color:#94a3b8}
        .wiki-image-preview-box{margin-top:8px;padding:10px;border:1px solid #3b4b62;border-radius:10px;background:#080f1c;display:flex;align-items:center;justify-content:center;min-height:70px;max-height:300px;overflow:auto}
        .wiki-image-preview-box[hidden]{display:none}
        .wiki-image-preview-box img{display:block;max-width:100%;max-height:270px;object-fit:contain;border-radius:6px}
        .wiki-image-preview-error{font-size:12px;color:#fca5a5;padding:8px}
        .wiki-editor-section{border:1px solid #344357;border-radius:13px;background:linear-gradient(145deg,rgba(30,41,59,.62),rgba(15,23,42,.62));overflow:hidden;box-shadow:0 3px 12px #02061722}
        .wiki-editor-section-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(15,23,42,.55);border-bottom:1px solid #344357}
        .wiki-editor-section-icon{width:33px;height:33px;display:grid;place-items:center;flex:0 0 33px;border:1px solid #45546a;background:#1e293b;border-radius:9px;font-size:16px}
        .wiki-editor-section-heading{min-width:0;flex:1}.wiki-editor-section-heading h4{font-size:14px;font-weight:750;margin:0;color:#f1f5f9}.wiki-editor-section-heading p{font-size:12px;line-height:1.4;color:#94a3b8;margin:3px 0 0}
        .wiki-editor-section-chevron{color:#94a3b8;font-size:17px;transition:transform .15s}.wiki-editor-section-head{cursor:default}
        .wiki-editor-section-body{padding:14px}.wiki-editor-fields{gap:14px 16px}
        .wiki-editor-field{padding:1px;gap:7px}.wiki-editor-field>label:first-child{font-size:12px;font-weight:650;color:#d2dbe7;line-height:1.3}.wiki-editor-field input,.wiki-editor-field textarea,.wiki-editor-field select{border-color:#3b4b62;background:#0a1221;border-radius:8px;transition:border-color .15s,box-shadow .15s;min-height:40px}
        .wiki-editor-field input:focus,.wiki-editor-field textarea:focus,.wiki-editor-field select:focus,.wiki-editor-search:focus{outline:none;border-color:#d8b45a;box-shadow:0 0 0 3px #d8b45a20}
        .wiki-editor-field textarea{min-height:115px;line-height:1.55}.wiki-editor-field.full textarea{min-height:130px}
        .wiki-editor-spoiler{padding:5px 0 0;opacity:.88;font-size:12px}.wiki-editor-spoiler input{min-height:auto;accent-color:#d8b45a}
        .wiki-editor-hint{font-size:12px;line-height:1.5;color:#93a4bb;margin-top:0}
        .wiki-linked-picker{border:1px solid #334155;border-radius:10px;padding:10px;background:#0b1220}.wiki-linked-search{margin-bottom:10px!important}
        .wiki-linked-groups{display:flex;flex-direction:column;gap:7px}.wiki-link-category{border:1px solid #344357;border-radius:9px;overflow:hidden;background:#111c2d}.wiki-link-category>summary{padding:10px 11px;background:#1b2739;font-size:12px;font-weight:700;cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px}.wiki-link-category>summary::-webkit-details-marker{display:none}.wiki-link-category>summary:after{content:'＋';margin-left:auto;color:#94a3b8}.wiki-link-category[open]>summary:after{content:'−'}.wiki-link-category>summary span{margin-left:auto;color:#d8b45a;font-size:12px}.wiki-link-category-items{max-height:210px;overflow:auto;padding:5px 7px;display:flex;flex-direction:column;gap:2px}.wiki-link-choice{display:flex;align-items:center;gap:8px;padding:6px 7px;border-radius:6px;min-width:0}.wiki-link-choice:hover{background:#243348}.wiki-link-choice input{min-height:auto;width:15px;height:15px;flex:0 0 15px;accent-color:#d8b45a}.wiki-link-choice span{flex:1;min-width:0;font-size:12px;line-height:1.4;color:#dce5ef}.wiki-link-choice small{font-size:12px;color:#8293aa;white-space:nowrap}.wiki-linked-picker [data-linked-count]{margin-top:9px;padding-top:8px;border-top:1px solid #2c3a4e;color:#d8b45a}
        .wiki-editor-footer{position:sticky;bottom:0;z-index:1000;isolation:isolate;margin:18px calc(-1 * clamp(16px,2vw,28px)) -22px;padding:12px clamp(16px,2vw,28px);background:#0b1220;backdrop-filter:none;border-top:1px solid #3b4b62;box-shadow:0 -8px 22px #02061788;justify-content:space-between}
        .wiki-editor-footer-copy{display:flex;flex-direction:column;gap:3px;min-width:0}.wiki-editor-footer-copy strong{font-size:12px;color:#dbe5f2}.wiki-editor-save-status{font-size:12px;line-height:1.4}.wiki-editor-footer-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.wiki-editor-footer .wiki-editor-btn{white-space:nowrap}.wiki-editor-footer .wiki-editor-btn.primary{box-shadow:0 3px 12px #d8b45a22}.wiki-editor-footer .wiki-editor-btn.danger{background:#321c25;border-color:#67313c}
        .wiki-editor-warning{padding:10px;margin-top:12px;border:1px solid #6b552b;border-radius:9px;background:#42200633}
        .wiki-editor-spoiler-tab span{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;margin-left:4px;padding:0 5px;border-radius:999px;background:#6b3d24;color:#fde68a;font-size:12px}
        .wiki-editor-spoiler-record{display:flex;flex-direction:column;gap:5px;margin-bottom:8px;padding:7px;border:1px solid #6b4d2c;border-radius:10px;background:#211b19}
        .wiki-editor-spoiler-record .wiki-editor-record{width:100%;text-align:left}
        .wiki-editor-unsplash{align-self:flex-start;padding:6px 9px;font-size:12px;border-color:#8a6525;color:#fde68a;background:#352811}
        .wiki-editor-unsplash:hover{background:#4a351a}
        @media(max-width:850px){.wiki-editor-panel{height:auto;min-height:94vh}.wiki-editor-body{grid-template-columns:1fr;overflow:visible}.wiki-editor-sidebar{max-height:none;overflow:visible;border-right:0;border-bottom:1px solid #334155}.wiki-editor-list{max-height:24vh}.wiki-editor-main{overflow:visible;max-height:none}.wiki-editor-footer{position:sticky;bottom:0}.wiki-editor-section-body{padding:11px}}
        @media(max-width:560px){.wiki-editor-head{padding:12px;gap:10px}.wiki-editor-head h2{font-size:16px}.wiki-editor-actions{gap:5px}.wiki-editor-actions .wiki-editor-btn{padding:7px 8px;font-size:12px}.wiki-editor-main{padding:13px 11px 20px}.wiki-editor-form-title{align-items:flex-start;flex-direction:column}.wiki-editor-form-title h3{font-size:19px!important}.wiki-editor-unsaved-state{white-space:normal}.wiki-editor-fields{grid-template-columns:1fr}.wiki-editor-field.full{grid-column:auto}.wiki-editor-footer{gap:10px;align-items:stretch;flex-direction:column}.wiki-editor-footer-actions{display:grid;grid-template-columns:1fr 1fr}.wiki-editor-footer-actions .primary{grid-column:1/-1;grid-row:1}.wiki-editor-footer-actions .danger{grid-column:1/-1;grid-row:2}}
        .wiki-link-category-items{contain:layout paint;content-visibility:auto;overscroll-behavior:contain}
        .wiki-link-choice{content-visibility:auto;contain-intrinsic-size:32px}
        .wiki-link-load-more{display:block;width:100%;margin:7px 0 2px;padding:8px;border:1px solid #475569;border-radius:7px;background:#1e293b;color:#e2e8f0;cursor:pointer}
        .wiki-link-load-more:hover{border-color:#d8b45a;color:#f8fafc}
        .wiki-link-list-meta,.wiki-link-empty{font-size:12px;color:#94a3b8;padding:7px 5px;text-align:center}
        .wiki-editor-section{box-shadow:none;background:linear-gradient(145deg,rgba(30,41,59,.50),rgba(15,23,42,.50))}
        `;
        style.textContent += `
        /* Компактный редактор: короткие поля, сворачиваемые секции, иконки вместо пояснений. */
        .wiki-editor-section-head{cursor:pointer;user-select:none;outline:none}
        .wiki-editor-section-head:focus-visible{box-shadow:inset 0 0 0 2px #d8b45a}
        .wiki-editor-section.collapsed .wiki-editor-section-body{display:none}
        .wiki-editor-section.collapsed .wiki-editor-section-head{border-bottom-color:transparent}
        .wiki-editor-section-chevron{transition:transform .16s ease}
        .wiki-editor-section.collapsed .wiki-editor-section-chevron{transform:rotate(-90deg)}
        .wiki-editor-section-heading p,.wiki-editor-hint,.wiki-editor-global-spoiler small,.wiki-character-crop-control small,.wiki-editor-footer-copy strong,.wiki-editor-warning{display:none!important}
        .wiki-editor-fields{gap:9px 12px}
        .wiki-editor-section-body{padding:10px 12px}
        .wiki-editor-section-head{padding:9px 12px}
        .wiki-editor-section-icon{width:29px;height:29px;flex-basis:29px;font-size:14px}
        .wiki-editor-section-heading h4{font-size:13px}
        .wiki-editor-field{gap:4px;padding:0}
        .wiki-editor-field-topline{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:24px}
        .wiki-editor-field-topline>label:first-child{margin:0;min-width:0}
        .wiki-editor-field input,.wiki-editor-field select,.wiki-editor-search{min-height:36px;padding:7px 9px}
        .wiki-editor-field textarea,.wiki-editor-field.full textarea{min-height:38px;height:38px;line-height:1.45;padding:8px 9px;resize:none;overflow-y:hidden}
        .wiki-editor-linked-count{display:block;color:#94a3b8;font-size:12px;line-height:1.3;margin-top:4px}
        .wiki-editor-spoiler{display:inline-flex;align-items:center;justify-content:center;flex:0 0 25px;width:25px;height:24px;margin:0;padding:0;border:1px solid transparent;border-radius:6px;cursor:pointer;color:#94a3b8;opacity:1}
        .wiki-editor-spoiler:hover{background:#263449;border-color:#475569}
        .wiki-editor-spoiler input{position:absolute!important;opacity:0!important;width:1px!important;height:1px!important;min-height:0!important;margin:0!important;pointer-events:none}
        .wiki-editor-spoiler span{font-size:15px;line-height:1;white-space:nowrap}
        .wiki-editor-spoiler:has(input:checked){color:#fbbf24;background:#3b2d17;border-color:#765a27}
        .wiki-editor-optional-field[hidden]{display:none!important}
        .wiki-editor-add-optional{justify-self:start;display:inline-flex;align-items:center;gap:5px;padding:7px 10px;border:1px dashed #59677b;border-radius:8px;background:#111c2d;color:#cbd5e1;font:inherit;font-size:12px;cursor:pointer}
        .wiki-editor-add-optional:hover{border-color:#d8b45a;color:#ffe29a;background:#262719}
        .wiki-editor-inline-control{display:flex;align-items:center;gap:6px;min-width:0}
        .wiki-editor-inline-control select{flex:1;min-width:0}
        .wiki-editor-inline-control .wiki-editor-btn{flex:0 0 auto;padding:7px 9px;font-size:12px;white-space:nowrap}
        .wiki-editor-section-body .wiki-legacy-fruit-note>div:first-of-type{display:none!important}
        .wiki-legacy-fruit-note:not([open]){margin-top:5px!important}
        .wiki-editor-global-spoiler{padding:8px 10px;margin-bottom:10px;align-items:center}
        .wiki-editor-footer{margin-top:10px;padding-top:10px}
        .wiki-editor-footer-copy{display:block;min-width:0}
        .wiki-editor-save-status{font-size:12px}
        @media(max-width:560px){.wiki-editor-field-topline>label:first-child{font-size:12px}.wiki-editor-section-body{padding:9px}.wiki-editor-inline-control{align-items:stretch}.wiki-editor-inline-control .wiki-editor-btn{padding:7px 8px}}
        /* Предпросмотр изображения — компактная иконка рядом с переключателем спойлера. */
        .wiki-editor-field-actions{display:inline-flex;align-items:center;justify-content:flex-end;gap:4px;flex:0 0 auto}
        .wiki-image-preview-toggle{display:inline-flex;align-items:center;justify-content:center;flex:0 0 25px;width:25px;height:24px;padding:0;border:1px solid transparent;border-radius:6px;background:transparent;color:#cbd5e1;font:inherit;font-size:14px;line-height:1;cursor:pointer}
        .wiki-image-preview-toggle:hover,.wiki-image-preview-toggle[aria-expanded="true"]{background:#263449;border-color:#475569;color:#f8fafc}
        .wiki-image-preview-box{margin-top:5px}
        /* Панель обрезки занимает ширину секции, справа размещаются статус и появление. */
        #wikiEditorForm .wiki-editor-fields > .wiki-editor-field[data-editor-field="person_image_position"]{grid-column:1 / -1!important}
        .wiki-character-crop-editor{grid-template-columns:minmax(175px,.78fr) 196px minmax(220px,1.22fr);align-items:start;gap:12px}
        .wiki-character-crop-side-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:9px 10px;min-width:0}
        .wiki-character-crop-side-fields > [data-editor-field="status"]{grid-column:1 / -1}
        .wiki-character-crop-side-fields .wiki-editor-field{min-width:0}
        .wiki-character-crop-side-fields .wiki-editor-field input,.wiki-character-crop-side-fields .wiki-editor-field select{min-width:0}
        @media(max-width:720px){.wiki-character-crop-editor{grid-template-columns:minmax(0,1fr)!important}.wiki-character-crop-side-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.wiki-character-crop-preview{margin-inline:auto}}
        @media(max-width:420px){.wiki-character-crop-side-fields{grid-template-columns:minmax(0,1fr)}.wiki-character-crop-side-fields > [data-editor-field="status"]{grid-column:auto}}
        /* Спойлер относится к конкретному полю: переключатель находится внутри его контрола. */
        .wiki-editor-control-shell{position:relative;display:block;width:100%;min-width:0}
        .wiki-editor-control-shell>input:not([type="range"]),.wiki-editor-control-shell>textarea,.wiki-editor-control-shell>select{width:100%;padding-right:43px!important}
        .wiki-editor-control-shell:has(.wiki-image-preview-toggle)>input{padding-right:69px!important}
        .wiki-editor-control-shell:has(select[data-field])>select{padding-right:66px!important}
        .wiki-editor-control-actions{position:absolute;z-index:5;right:5px;top:50%;transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:flex-end;gap:2px;max-width:calc(100% - 8px)}
        .wiki-editor-control-shell:has(select[data-field])>.wiki-editor-control-actions{right:27px}
        .wiki-editor-control-shell:has(textarea)>.wiki-editor-control-actions{top:7px;transform:none}
        .wiki-editor-control-search{position:relative;width:100%;min-width:0}
        .wiki-editor-control-search>.wiki-search-select-input{padding-right:67px!important}
        .wiki-editor-control-target-crop{position:relative;padding-top:27px}
        .wiki-editor-control-target-crop>.wiki-editor-control-actions{top:0;right:0;transform:none}
        .wiki-editor-control-shell>.wiki-linked-search{margin-bottom:0!important}
        .wiki-editor-control-shell:has(.wiki-linked-search){margin-bottom:2px}
        .wiki-editor-control-actions .wiki-editor-spoiler{flex:0 0 24px;width:24px;height:23px}
        .wiki-editor-control-actions .wiki-image-preview-toggle{flex:0 0 24px;width:24px;height:23px}
        .wiki-editor-field-topline>.wiki-editor-field-actions:empty{display:none}
        @media(max-width:720px){.wiki-character-crop-editor{grid-template-columns:minmax(0,1fr)!important}.wiki-character-crop-side-fields{grid-template-columns:repeat(2,minmax(0,1fr))}}
        `;
        style.textContent += `
        .wiki-editor-list-tools{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin:-2px 0 8px}
        .wiki-editor-list-tools select{width:100%;min-width:0;min-height:36px;padding:7px 9px;border:1px solid #3b4a60;border-radius:8px;background:#101a2a;color:#dce5f1;font:inherit;font-size:12px}
        .wiki-editor-list-meta{margin:-3px 0 9px;font-size:12px;line-height:1.35;color:#8190a5}
        .wiki-editor-form-title-actions{display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:0}
        .wiki-editor-collapse-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}
        .wiki-editor-collapse-actions .wiki-editor-btn{padding:5px 8px;font-size:12px}
        .wiki-linked-selected{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 8px}
        .wiki-linked-selected[hidden]{display:none!important}
        .wiki-linked-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:3px 4px 3px 8px;border:1px solid #41536b;border-radius:999px;background:#172437;color:#dbeafe;font-size:12px;line-height:1.35}
        .wiki-linked-chip>span{min-width:0;overflow-wrap:anywhere}
        .wiki-linked-chip button{flex:0 0 auto;border:0;border-radius:50%;width:19px;height:19px;padding:0;background:#273449;color:#cbd5e1;font:inherit;cursor:pointer}
        .wiki-linked-chip button:hover{background:#7f1d1d;color:#fff}
        .wiki-linked-chip.is-missing{border-color:#b45309;background:#422006;color:#fde68a}
        .wiki-linked-chip.is-spoiler-link{border-color:#765a27;background:#302716;color:#f8d88a}
        .fruit-owner-hidden{color:#94a3b8;font-size:inherit;font-style:italic}
        .wiki-editor-diagnostics-summary{display:flex;flex-direction:column;gap:4px;margin:0 0 9px;padding:11px 12px;border:1px solid #3d506a;border-radius:10px;background:#111e30;color:#dbe5f2;font-size:12px}
        .wiki-editor-diagnostics-summary span{color:#fbbf24;font-size:12px}
        .wiki-editor-diagnostics-summary small{color:#94a3b8;font-size:12px;line-height:1.4}
        .wiki-editor-issue-record{align-items:flex-start}
        .wiki-editor-issue-record.is-error{border-color:#7f3d43;background:linear-gradient(120deg,#321c25,#1a2433)}
        .wiki-editor-issue-record.is-warning{border-color:#765a27;background:linear-gradient(120deg,#32291c,#1a2433)}
        .wiki-editor-field-problem-pulse{animation:wikiEditorIssuePulse 1.3s ease-out}
        @keyframes wikiEditorIssuePulse{0%,100%{outline:0 solid transparent}20%,70%{outline:2px solid #d8b45a;outline-offset:4px}}
        .wiki-story-ongoing-toggle{display:flex;align-items:center;gap:9px;min-height:40px;padding:9px 11px;border:1px solid #3b4a60;border-radius:8px;background:#101a2a;color:#dce5f1;font-size:13px;cursor:pointer}
        .wiki-story-ongoing-toggle input[data-field="ongoing"]{width:16px;min-width:16px;height:16px;accent-color:#d8b45a;margin:0}
        .wiki-editor-field[data-editor-field="ongoing"] .wiki-editor-control-shell{display:block;border:0;background:transparent;padding:0}
        .wiki-editor-field[data-editor-field="ongoing"] .wiki-editor-control-actions{right:8px}
        .wiki-editor-spoiler-field-list{display:flex;flex-wrap:wrap;gap:5px;padding:2px 3px 5px}
        .wiki-editor-spoiler-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 7px;border:1px solid #765a27;border-radius:7px;background:#352811;color:#fde68a;font:inherit;font-size:12px;cursor:pointer;max-width:100%}
        .wiki-editor-spoiler-chip span{font-size:14px;line-height:.8}
        .wiki-editor-spoiler-chip:hover{border-color:#d8b45a;background:#4a351a}
        #wikiEditorDiagnostics.active{border-color:#d8b45a;color:#ffe29a;background:#332c1d}
        @media(max-width:560px){.wiki-editor-form-title-actions{align-items:flex-start}.wiki-editor-collapse-actions{justify-content:flex-start}.wiki-editor-list-tools{grid-template-columns:1fr 1fr}.wiki-editor-list-tools select{font-size:12px}}
        `;
        style.textContent += `
        .wiki-owner-select .wiki-search-select-results{position:static;top:auto;left:auto;right:auto;max-height:190px;margin-top:5px;box-shadow:none;background:#0b1220;border-color:#475569}
        .wiki-owner-select .wiki-search-select-option{padding:7px 8px}
        .wiki-editor-control-target-crop{position:relative}
        .wiki-character-crop-side-fields{min-width:0}
`;
        document.head.appendChild(style);
        // Запуск редактора доступен только сочетанием Ctrl+Shift+F10.
        const overlay=document.createElement('div');overlay.id='wikiEditorOverlay';overlay.className='wiki-editor-overlay';
        overlay.innerHTML=`<div class="wiki-editor-panel" role="dialog" aria-modal="true" aria-label="Редактор"><div class="wiki-editor-head"><h2>✎ Редактор</h2><div class="wiki-editor-actions"><button class="wiki-editor-btn" id="wikiEditorDiagnostics" aria-pressed="false">⚑ Проверка данных</button><button class="wiki-editor-btn" id="wikiEditorSettings">Связи и цвета</button><button class="wiki-editor-btn" id="wikiEditorExport">Экспорт JSON</button><button class="wiki-editor-btn" id="wikiEditorExportHTML">Скачать HTML с данными</button><button class="wiki-editor-btn" id="wikiEditorImportBtn">Импорт JSON</button><input id="wikiEditorImportFile" type="file" accept="application/json,.json" hidden><button class="wiki-editor-btn" id="wikiEditorClose">Закрыть ✕</button></div></div><div class="wiki-editor-body"><aside class="wiki-editor-sidebar"><div class="wiki-editor-tabs" id="wikiEditorTabs"></div><input id="wikiEditorSearch" class="wiki-editor-search" placeholder="Найти статью…"><div class="wiki-editor-list-tools" id="wikiEditorListTools"><select id="wikiEditorFilter" aria-label="Фильтр списка статей"><option value="all">Все статьи</option><option value="spoiler">Со спойлерами</option><option value="draft">Черновики</option><option value="issues">С ошибками</option><option value="no-image">Без изображения</option><option value="no-description">Без описания</option><option value="no-links">Без связанных статей</option></select><select id="wikiEditorSort" aria-label="Сортировка списка статей"><option value="recent">Сначала новые</option><option value="name">Название: А—Я</option><option value="id">ID: А—Я</option><option value="issues">Больше ошибок</option><option value="chapter_asc">По главам: от ранних</option><option value="chapter_desc">По главам: от поздних</option><option value="episode_asc">По эпизодам: от ранних</option><option value="episode_desc">По эпизодам: от поздних</option></select></div><div class="wiki-editor-list-meta" id="wikiEditorListMeta" aria-live="polite"></div><button type="button" class="wiki-editor-btn" id="wikiEditorResetPreview1562" style="width:100%;margin-bottom:8px">Сбросить приближения (100%)</button><button class="wiki-editor-btn primary" id="wikiEditorNew" style="width:100%;margin-bottom:12px">＋ Новая статья</button><div id="wikiEditorList" class="wiki-editor-list"></div><div class="wiki-editor-warning">Спойлерные статьи скрыты в обычной вики, но остаются здесь доступными для редактирования.</div></aside><main class="wiki-editor-main" id="wikiEditorForm"><div class="wiki-editor-empty">Выбери статью или создай новую.</div></main></div></div>`;
        /* Не закрывать редактор при клике по затемнённому фону: предотвращает случайную потерю несохранённых изменений. Закрытие доступно только кнопкой «Закрыть». */
        overlay.addEventListener('click',e=>{if(e.target===overlay){e.preventDefault();e.stopPropagation();}});document.body.appendChild(overlay);
        document.getElementById('wikiEditorClose').addEventListener('click',closeManager);
        document.getElementById('wikiEditorSearch').addEventListener('input',e=>{managerQuery=e.target.value;renderManagerList();});
        document.getElementById('wikiEditorFilter').addEventListener('change',e=>{managerFilter=e.target.value;renderManagerList();});
        document.getElementById('wikiEditorSort').addEventListener('change',e=>{managerSort=e.target.value;renderManagerList();});
        document.getElementById('wikiEditorNew').addEventListener('click',()=>newRecord(activeType));
        document.getElementById('wikiEditorResetPreview1562').addEventListener('click',wkResetAllPreviews1562);
        document.getElementById('wikiEditorDiagnostics').addEventListener('click',()=>{managerDiagnosticsMode=!managerDiagnosticsMode;managerAchievementsMode=false;managerSpoilerMode=false;settingsMode=false;editingId=null;managerQuery='';document.getElementById('wikiEditorSearch').value='';renderManagerTabs();renderManagerList();document.getElementById('wikiEditorForm').innerHTML=managerDiagnosticsMode?'<div class="wiki-editor-empty">Выбери проблему слева, чтобы открыть соответствующую статью и исправить её. Ничего не изменяется автоматически.</div>':'<div class="wiki-editor-empty">Выбери статью или создай новую.</div>';});
        document.getElementById('wikiEditorSettings').addEventListener('click',()=>{settingsMode=!settingsMode;managerDiagnosticsMode=false;managerAchievementsMode=false;managerSpoilerMode=false;renderManager();});
        document.getElementById('wikiEditorExport').addEventListener('click',exportJSON);
        document.getElementById('wikiEditorExportHTML').addEventListener('click',exportHTMLWithData);
        document.getElementById('wikiEditorImportBtn').addEventListener('click',()=>document.getElementById('wikiEditorImportFile').click());
        document.getElementById('wikiEditorImportFile').addEventListener('change',importJSON);
        // Вкладки редактора считают проверку данных по всем записям — это заметная пауза при запуске.
        // Рисуем их, когда браузер освободится; при открытии редактора они всё равно перерисовываются сразу.
        if(window.requestIdleCallback) requestIdleCallback(()=>renderManagerTabs(),{timeout:4000}); else setTimeout(renderManagerTabs,1500);
    }
    function renderManagerTabs(){
        const host=document.getElementById('wikiEditorTabs');if(!host)return;
        const spoilerCount=types.reduce((n,t)=>n+allRecords(t).filter(x=>isRecordSpoilerActive(x,t)).length,0);
        host.innerHTML=types.map(t=>`<button type="button" class="wiki-editor-tab ${!managerSpoilerMode&&!managerDiagnosticsMode&&!managerAchievementsMode&&t===activeType?'active':''}" data-type="${t}">${collections[t].icon} ${collections[t].label}</button>`).join('')+`<button type="button" class="wiki-editor-tab ${managerAchievementsMode?'active':''}" data-achievements-tab>Достижения</button><button type="button" class="wiki-editor-tab wiki-editor-spoiler-tab ${managerSpoilerMode?'active':''}" data-spoiler-tab title="Статьи, скрытые по текущему прогрессу">🔒 Скрытые <span>${spoilerCount}</span></button><button type="button" class="wiki-editor-tab wiki-spoiler-show-all-global" data-spoiler-show-all-global style="flex-basis:100%;width:100%;white-space:normal;line-height:1.35;border-color:${spoilerAuditMode?'#4ade80':'#d8b45a'};color:${spoilerAuditMode?'#bbf7d0':'#fde68a'}">${spoilerAuditMode?'✓ Все спойлеры отображаются':'👁️ Отобразить все спойлеры'}</button>`;
        const sidebar=host.closest('.wiki-editor-sidebar');if(sidebar)sidebar.classList.toggle('achievements-mode',managerAchievementsMode);
        host.querySelectorAll('[data-type]').forEach(btn=>btn.addEventListener('click',()=>{managerAchievementsMode=false;managerSpoilerMode=false;managerDiagnosticsMode=false;settingsMode=false;activeType=btn.dataset.type;editingId=null;managerQuery='';const searchBox=document.getElementById('wikiEditorSearch');if(searchBox)searchBox.value='';managerFilter='all';const filter=document.getElementById('wikiEditorFilter');if(filter)filter.value='all';renderManagerTabs();renderManagerList();document.getElementById('wikiEditorForm').innerHTML='<div class="wiki-editor-empty">Выбери статью или создай новую.</div>';}));
        host.querySelector('[data-achievements-tab]')?.addEventListener('click',()=>{managerAchievementsMode=true;managerSpoilerMode=false;managerDiagnosticsMode=false;settingsMode=false;editingId=null;managerQuery='';const searchBox=document.getElementById('wikiEditorSearch');if(searchBox)searchBox.value='';renderManagerTabs();renderManager();});
        host.querySelector('[data-spoiler-tab]')?.addEventListener('click',()=>{managerAchievementsMode=false;managerSpoilerMode=true;managerDiagnosticsMode=false;settingsMode=false;editingId=null;managerQuery='';const searchBox=document.getElementById('wikiEditorSearch');if(searchBox)searchBox.value='';renderManagerTabs();renderManagerList();});
        host.querySelector('[data-spoiler-show-all-global]')?.addEventListener('click',()=>{spoilerAuditMode=!spoilerAuditMode;if(spoilerAuditMode&&vasSel)window.__wikiViewAs.set(null);fruitCurrentPage=1;try{window.__wikiSpoilerAuditMode=()=>spoilerAuditMode;window.__wikiAchievementPreviewMode=spoilerAuditMode;}catch(e){};try{document.dispatchEvent(new CustomEvent('wiki:spoiler-audit-mode-changed',{detail:{enabled:spoilerAuditMode}}));}catch(e){};refreshWiki();renderManagerTabs();if(managerSpoilerMode)renderManagerList();});
        const search=document.getElementById('wikiEditorSearch');if(search)search.placeholder=managerAchievementsMode?'Управление медалями':managerSpoilerMode?'Найти статью или спойлерное поле…':managerDiagnosticsMode?'Поиск по проблемам…':'Найти статью…';
        const create=document.getElementById('wikiEditorNew');if(create){create.hidden=managerSpoilerMode||managerDiagnosticsMode||settingsMode||managerAchievementsMode;create.textContent=activeType==='story'?'＋ Новая арка':'＋ Новая статья';}
        const tools=document.getElementById('wikiEditorListTools');if(tools)tools.hidden=managerSpoilerMode||managerDiagnosticsMode||settingsMode||managerAchievementsMode;
        const listMeta=document.getElementById('wikiEditorListMeta');if(listMeta)listMeta.hidden=managerDiagnosticsMode||managerAchievementsMode;
        const filterSelect=document.getElementById('wikiEditorFilter');
        if(filterSelect){
            const imageOption=filterSelect.querySelector('option[value="no-image"]');if(imageOption)imageOption.disabled=!supportsImageFilter(activeType);
            const descriptionOption=filterSelect.querySelector('option[value="no-description"]');if(descriptionOption)descriptionOption.disabled=!['character','story','fruit','useful'].includes(activeType);
            if((managerFilter==='no-image'&&!supportsImageFilter(activeType))||(managerFilter==='no-description'&&!['character','story','fruit','useful'].includes(activeType))){managerFilter='all';filterSelect.value='all';}
            else filterSelect.value=managerFilter;
        }
        const sortSelect=document.getElementById('wikiEditorSort');if(sortSelect)sortSelect.value=managerSort;
        const diag=document.getElementById('wikiEditorDiagnostics');if(diag){const count=collectAllDataIssues().length;diag.textContent=`⚑ Проверка данных${count?` (${count})`:''}`;diag.classList.toggle('active',managerDiagnosticsMode);diag.setAttribute('aria-pressed',String(managerDiagnosticsMode));}
    }
    function renderManager(){
      renderManagerTabs();
      if(settingsMode){renderSettingsPanel();return;}
      if(managerAchievementsMode){const host=document.getElementById('wikiEditorForm');if(host){host.innerHTML='<div id="wikiEditorAchievementManagerMount"></div>';window.dispatchEvent(new CustomEvent('wiki:open-achievements-manager'));}return;}
      renderManagerList();if(managerSpoilerMode)return;
      if(managerDiagnosticsMode)document.getElementById('wikiEditorForm').innerHTML='<div class="wiki-editor-empty">Выбери проблему слева, чтобы открыть соответствующую статью и исправить её. Ничего не изменяется автоматически.</div>';else renderEditorForm();
    }
    function renderSettingsPanel(){
      const host=document.getElementById('wikiEditorForm');
      if(!host)return;
      let selectedCategory='status';
      let searchText='';
      let dirty=false;
      const meta={
        status:{label:'Статусы персонажей',keyLabel:'Статус',sources:['character'],fields:['status','status2']},
        type:{label:'Типы дьявольских плодов',keyLabel:'Тип плода',sources:['fruit'],fields:['type']},
        useful:{label:'Категории вкладки «Полезное»',keyLabel:'Категория',sources:['useful'],fields:['type']},
        saga:{label:'Саги',keyLabel:'Сага',sources:['character','story','reward'],fields:['saga']},
        progress:{label:'Цвета шкалы прогресса',keyLabel:'Направление',sources:[],fields:[]}
      };
      const escape=escapeHTMLLocal;
      const normalizeColor=value=>/^#[\da-f]{6}$/i.test(String(value||''))?String(value).toLowerCase():'#a78bfa';
      const norm=value=>String(value??'').replace(/\s+/g,' ').trim().toLocaleLowerCase('ru');
      const splitValues=value=>String(value??'').split(/[,;\n\r]+/).map(v=>v.trim()).filter(Boolean);
      const builtInColor=(category,value)=>{
        try{
          if(category==='status'&&typeof getCharacterStatusAccent==='function')return normalizeColor(getCharacterStatusAccent(value));
          if(category==='saga'&&typeof getSagaAccent==='function')return normalizeColor(getSagaAccent(value));
          if(category==='type'&&typeof getFruitTypeAccent==='function')return normalizeColor(getFruitTypeAccent(value));
          if(category==='useful'&&typeof usefulTypeAccent==='function')return normalizeColor(usefulTypeAccent(value));
          if(category==='progress')return normalizeColor(String(value).toLocaleLowerCase('ru')==='аниме'?'#60d9ff':'#efc66b');
        }catch(e){}
        return '#d8b45a';
      };
      const collectValues=category=>{
        const values=new Map();
        const add=value=>{const clean=String(value??'').trim();if(!clean||clean==='Нет'||clean==='-')return;const key=norm(clean);if(!values.has(key))values.set(key,clean);};
        const cfg=meta[category];
        if(cfg){
          cfg.sources.forEach(type=>allRecords(type).forEach(record=>cfg.fields.forEach(field=>splitValues(rawValue(record,field)).forEach(add))));
          if(category==='arc')allRecords('story').forEach(record=>add(rawValue(record,'name')));
          if(category==='progress'){add('Аниме');add('Манга');}
          if(category==='status'){add('Фруктовик');add('Анимация');}
          if(category==='status')allRecords('character').forEach(record=>{try{(JSON.parse(rawValue(record,'future_status')||'[]')||[]).forEach(f=>{if(f&&f.s)splitValues(f.s).forEach(add);});}catch(e){}});
        }
        // Цвета для значений, которых больше нет ни в одной статье, в списке не показываем (сами цвета сохраняются).
        if(!cfg||!cfg.sources.length)Object.keys(accentSettings||{}).forEach(key=>{
          const sep=key.indexOf('::');if(sep<0||key.slice(0,sep)!==category)return;add(key.slice(sep+2));
        });
        return [...values.values()].sort((a,b)=>a.localeCompare(b,'ru'));
      };
      const safeAccentKey=(category,value)=>category+'::'+String(value).trim();
      const currentColor=(category,value)=>normalizeColor(accentSettings[safeAccentKey(category,value)]||builtInColor(category,value));
      const setStatus=text=>{const el=host.querySelector('#accentEditorStatus');if(el)el.textContent=text;};
      const applyLive=()=>{
        try{applyAccentSettings();}catch(e){console.error('Не удалось применить цветовые акценты:',e);setStatus('Не удалось применить цвета: '+e.message);}
        try{applyRewardRankColors();}catch(e){console.error('Не удалось применить цвета наград:',e);setStatus('Не удалось применить цвета наград: '+e.message);}
        // Шкала прогресса использует цвета в inline-переменных своих узлов, поэтому её
        // нужно перерисовать после live-изменения палитры, а не ждать перехода на другую вкладку.
        try{document.dispatchEvent(new CustomEvent('wiki:accent-settings-changed'));}catch(e){}
        dirty=true;setStatus('Есть несохранённые изменения. Нажми «Сохранить цвета».');
      };
      host.innerHTML=`
        <style>
          #wikiEditorForm .accent-v2{color:#e2e8f0;max-width:100%;}
          #wikiEditorForm .accent-v2-head{margin:0 0 14px;padding:2px 0 14px;border-bottom:1px solid #334155;}
          #wikiEditorForm .accent-v2-title{margin:0 0 5px;font-size:22px;line-height:1.25;color:#f8fafc;}
          #wikiEditorForm .accent-v2-subtitle{margin:0;color:#94a3b8;font-size:13px;line-height:1.55;max-width:900px;}
          #wikiEditorForm .accent-v2-tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0;}
          #wikiEditorForm .accent-v2-tab{border:1px solid #3a4a61;border-radius:9px;padding:9px 12px;background:#1b2637;color:#cbd5e1;font:inherit;font-size:13px;cursor:pointer;transition:background .15s,border-color .15s,color .15s;}
          #wikiEditorForm .accent-v2-tab:hover{background:#26364d;border-color:#7185a2;}
          #wikiEditorForm .accent-v2-tab.active{background:#342e23;border-color:var(--wk-accent,#d4a84f);color:#ffe0a0;}
          #wikiEditorForm .accent-v2-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;}
          #wikiEditorForm .accent-v2-search{flex:1 1 220px;min-width:0;width:100%;border:1px solid #3a4a61;border-radius:9px;padding:10px 12px;background:#0d1625;color:#f8fafc;font:inherit;}
          #wikiEditorForm .accent-v2-count{font-size:12px;color:#94a3b8;white-space:nowrap;}
          #wikiEditorForm .accent-v2-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}
          #wikiEditorForm .accent-v2-row{display:grid;grid-template-columns:minmax(0,1fr) 48px;align-items:center;gap:12px;min-width:0;padding:12px;border:1px solid #334155;border-radius:11px;background:linear-gradient(145deg,rgba(30,41,59,.82),rgba(15,23,42,.82));}
          #wikiEditorForm .accent-v2-row-name{display:block;min-width:0;font-size:14px;font-weight:650;line-height:1.35;color:#f1f5f9;overflow-wrap:anywhere;}
          #wikiEditorForm .accent-v2-row-key{display:block;margin-top:4px;color:#8494aa;font-size:12px;line-height:1.35;}
          #wikiEditorForm .accent-v2-color{width:48px;height:42px;padding:3px;border:1px solid #53647c;border-radius:9px;background:#111827;cursor:pointer;}
          #wikiEditorForm .accent-v2-hex{display:flex;align-items:center;gap:8px;margin-top:9px;}
          #wikiEditorForm .accent-v2-hex code{font-size:12px;color:#aebed3;letter-spacing:.02em;}
          #wikiEditorForm .accent-v2-swatch{height:5px;flex:1;border-radius:999px;background:var(--swatch);box-shadow:0 0 12px color-mix(in srgb,var(--swatch) 38%,transparent);}
          #wikiEditorForm .accent-v2-add{display:grid;grid-template-columns:minmax(130px,1fr) 48px auto;align-items:end;gap:9px;margin-top:16px;padding:14px;border:1px dashed #46566e;border-radius:12px;background:rgba(15,23,42,.46);}
          #wikiEditorForm .accent-v2-field label{display:block;margin-bottom:6px;color:#aebed3;font-size:12px;}
          #wikiEditorForm .accent-v2-field input{width:100%;min-width:0;border:1px solid #3a4a61;border-radius:8px;padding:9px 10px;background:#0d1625;color:#f8fafc;font:inherit;font-size:13px;}
          #wikiEditorForm .accent-v2-add .accent-v2-color{width:48px;}
          #wikiEditorForm .accent-v2-btn{border:1px solid #465a74;border-radius:9px;padding:10px 13px;background:#202d40;color:#e2e8f0;font:inherit;font-size:13px;font-weight:600;cursor:pointer;}
          #wikiEditorForm .accent-v2-btn.primary{background:#423522;border-color:#b9904a;color:#ffe5a7;}
          #wikiEditorForm .accent-v2-btn:hover{filter:brightness(1.12);}
          #wikiEditorForm .accent-v2-footer{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid #334155;}
          #wikiEditorForm .accent-v2-status{font-size:12px;color:#94a3b8;align-self:center;flex:1 1 180px;}
          #wikiEditorForm .accent-v2-reward-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
          #wikiEditorForm .accent-v2-reward-card{display:grid;grid-template-columns:minmax(0,1fr) 52px;align-items:center;gap:12px;padding:14px;border:1px solid #334155;border-radius:12px;background:linear-gradient(145deg,rgba(30,41,59,.82),rgba(15,23,42,.82));}
          #wikiEditorForm .accent-v2-reward-card strong{display:block;font-size:14px;}
          #wikiEditorForm .accent-v2-reward-card small{display:block;margin-top:4px;color:#94a3b8;font-size:12px;line-height:1.4;}
          #wikiEditorForm .accent-v2-empty{padding:22px 14px;border:1px dashed #46566e;border-radius:10px;color:#94a3b8;text-align:center;font-size:13px;}
          @media(max-width:760px){#wikiEditorForm .accent-v2-title{font-size:19px}#wikiEditorForm .accent-v2-list{grid-template-columns:1fr}#wikiEditorForm .accent-v2-reward-grid{grid-template-columns:1fr}#wikiEditorForm .accent-v2-add{grid-template-columns:minmax(0,1fr) 48px}#wikiEditorForm .accent-v2-add button{grid-column:1/-1;width:100%}#wikiEditorForm .accent-v2-tab{flex:1 1 calc(50% - 7px);text-align:center}}
        </style>
        <div class="accent-v2">
          <div class="accent-v2-head"><h3 class="accent-v2-title">🎨 Цветовые акценты</h3><p class="accent-v2-subtitle">Отдельные палитры для статусов, типов плодов, «Полезного», саг, шкалы прогресса и наград. Цвета манги и аниме настраиваются отдельно; арки наследуют цвет своей саги. Изменения применяются сразу; кнопка сохранения записывает их в данные HTML и резервную копию.</p></div>
          <div class="accent-v2-tabs" id="accentV2Tabs">
            <button type="button" class="accent-v2-tab active" data-accent-category="status">👤 Статусы</button>
            <button type="button" class="accent-v2-tab" data-accent-category="type">🍎 Типы плодов</button>
            <button type="button" class="accent-v2-tab" data-accent-category="useful">💡 Полезное</button>
            <button type="button" class="accent-v2-tab" data-accent-category="saga">📚 Саги</button>
            <button type="button" class="accent-v2-tab" data-accent-category="progress">🧭 Шкала прогресса</button>
            <button type="button" class="accent-v2-tab" data-accent-category="reward">🏆 Награды</button>
          </div>
          <div class="accent-v2-tools"><input class="accent-v2-search" id="accentV2Search" placeholder="Найти статус, тип плода, категорию или сагу…" autocomplete="off"><span class="accent-v2-count" id="accentV2Count"></span></div>
          <div id="accentV2Content"></div>
          <div id="accentV2AddWrap"></div>
          <div class="accent-v2-footer"><button type="button" class="accent-v2-btn primary" id="accentV2Save">✓ Сохранить цвета</button><button type="button" class="accent-v2-btn" id="accentBack">← К статьям</button><span class="accent-v2-status" id="accentEditorStatus" aria-live="polite">Цвета загружены из текущего HTML.</span></div>
        </div>`;
      const content=host.querySelector('#accentV2Content');
      const tabs=host.querySelector('#accentV2Tabs');
      const search=host.querySelector('#accentV2Search');
      const count=host.querySelector('#accentV2Count');
      const addWrap=host.querySelector('#accentV2AddWrap');
      const rewardLabels={first:{title:'🥇 Первое место',desc:'Золото: фон, рамка, номер и сумма.'},second:{title:'🥈 Второе место',desc:'Серебро: фон, рамка, номер и сумма.'},third:{title:'🥉 Третье место',desc:'Бронза: фон, рамка, номер и сумма.'},other:{title:'Остальные места',desc:'Акцент карточек за пределами первой тройки.'}};
      function rowMarkup(category,value){
        const key=safeAccentKey(category,value), color=currentColor(category,value);
        return `<div class="accent-v2-row"><div><span class="accent-v2-row-name">${escape(value)}</span><span class="accent-v2-row-key">${escape(meta[category].keyLabel)} · ${escape(key)}</span><div class="accent-v2-hex"><code>${color}</code><span class="accent-v2-swatch" style="--swatch:${color}"></span></div></div><input class="accent-v2-color" type="color" data-accent-key="${escape(key)}" value="${color}" aria-label="Цвет: ${escape(value)}"></div>`;
      }
      function renderContent(){
        tabs.querySelectorAll('[data-accent-category]').forEach(button=>button.classList.toggle('active',button.dataset.accentCategory===selectedCategory));
        const query=norm(searchText);
        if(selectedCategory==='reward'){
          count.textContent='4 цветовых роли';
          content.innerHTML=`<div class="accent-v2-reward-grid">${Object.entries(rewardLabels).map(([key,item])=>{const color=normalizeColor(rewardRankColors[key]);return `<div class="accent-v2-reward-card"><div><strong>${item.title}</strong><small>${item.desc}</small><div class="accent-v2-hex"><code>${color}</code><span class="accent-v2-swatch" style="--swatch:${color}"></span></div></div><input class="accent-v2-color" type="color" data-reward-color="${key}" value="${color}" aria-label="${item.title}"></div>`;}).join('')}</div><p class="accent-v2-subtitle" style="margin-top:12px">Цвета наград — часть резервной копии и экспортируемого HTML, а не отдельная настройка только в памяти устройства.</p>`;
          addWrap.innerHTML='';return;
        }
        const values=collectValues(selectedCategory).filter(v=>!query||norm(v).includes(query));
        count.textContent=(n=>`${n} ${selectedCategory==='status'?ruPlural(n,'статус','статуса','статусов'):selectedCategory==='type'?ruPlural(n,'тип','типа','типов')+' плодов':selectedCategory==='useful'?ruPlural(n,'категория','категории','категорий'):selectedCategory==='progress'?ruPlural(n,'направление','направления','направлений'):ruPlural(n,'сага','саги','саг')}`)(values.length);
        content.innerHTML=values.length?`<div class="accent-v2-list">${values.map(v=>rowMarkup(selectedCategory,v)).join('')}</div>`:`<div class="accent-v2-empty">Ничего не найдено. Можно добавить новое значение ниже.</div>`;
        addWrap.innerHTML=`<div class="accent-v2-add"><div class="accent-v2-field"><label for="accentV2NewValue">Добавить значение в категорию «${escape(meta[selectedCategory].label)}»</label><input id="accentV2NewValue" placeholder="Название нового значения" maxlength="120"></div><div class="accent-v2-field"><label for="accentV2NewColor">Цвет</label><input id="accentV2NewColor" class="accent-v2-color" type="color" value="#a78bfa" aria-label="Цвет нового значения"></div><button type="button" class="accent-v2-btn" id="accentV2Add">＋ Добавить цвет</button></div>`;
        host.querySelector('#accentV2Add')?.addEventListener('click',()=>{
          const input=host.querySelector('#accentV2NewValue');const color=host.querySelector('#accentV2NewColor')?.value||'#a78bfa';const value=String(input?.value||'').trim();
          if(!value){setStatus('Введи название значения.');input?.focus();return;}
          const key=safeAccentKey(selectedCategory,value);accentSettings[key]=normalizeColor(color);applyLive();searchText='';search.value='';renderContent();setStatus('Добавлено: '+value+'. Нажми «Сохранить цвета».');
        });
      }
      tabs.addEventListener('click',event=>{const button=event.target.closest('[data-accent-category]');if(!button)return;selectedCategory=button.dataset.accentCategory;searchText='';search.value='';renderContent();});
      search.addEventListener('input',()=>{searchText=search.value;renderContent();});
      content.addEventListener('input',event=>{
        const colorInput=event.target.closest('[data-accent-key]');
        if(colorInput){const key=colorInput.dataset.accentKey;accentSettings[key]=normalizeColor(colorInput.value);const row=colorInput.closest('.accent-v2-row');if(row){const code=row.querySelector('code');if(code)code.textContent=accentSettings[key];const swatch=row.querySelector('.accent-v2-swatch');if(swatch)swatch.style.setProperty('--swatch',accentSettings[key]);}applyLive();return;}
        const rewardInput=event.target.closest('[data-reward-color]');
        if(rewardInput){rewardRankColors[rewardInput.dataset.rewardColor]=normalizeColor(rewardInput.value);const card=rewardInput.closest('.accent-v2-reward-card');if(card){const code=card.querySelector('code');if(code)code.textContent=rewardRankColors[rewardInput.dataset.rewardColor];const swatch=card.querySelector('.accent-v2-swatch');if(swatch)swatch.style.setProperty('--swatch',rewardRankColors[rewardInput.dataset.rewardColor]);}applyLive();}
      });
      host.querySelector('#accentV2Save').addEventListener('click',()=>{
        try{
          Object.keys(accentSettings||{}).forEach(key=>{if(!/^#[\da-f]{6}$/i.test(String(accentSettings[key]||'')))delete accentSettings[key];else accentSettings[key]=String(accentSettings[key]).toLowerCase();});
          Object.keys(rewardRankColors).forEach(key=>rewardRankColors[key]=normalizeColor(rewardRankColors[key]));
          try{localStorage.setItem(ACCENT_KEY,JSON.stringify(accentSettings));localStorage.setItem(REWARD_RANK_COLOR_KEY,JSON.stringify(rewardRankColors));}catch(e){/* embedded export is the portable source; localStorage is optional */}
          const saved=persist(false);
          applyAccentSettings();applyRewardRankColors();dirty=false;
          setStatus(saved?'✓ Цвета применены и сохранены в текущем хранилище. Для телефона скачай новый HTML.':'Цвета применены в этой вкладке; браузер запретил локальное сохранение. Скачай HTML для переноса настроек.');
          const btn=host.querySelector('#accentV2Save');if(btn){btn.textContent='✓ Сохранено';setTimeout(()=>{if(btn.isConnected)btn.textContent='✓ Сохранить цвета';},1600);}
        }catch(error){setStatus('Ошибка сохранения: '+error.message);console.error(error);}
      });
      host.querySelector('#accentBack').addEventListener('click',()=>{settingsMode=false;renderManager();});
      renderContent();
    }
    function applyRewardRankColors(){
      const safe={...DEFAULT_REWARD_RANK_COLORS,...rewardRankColors};
      const root=document.documentElement;
      root.style.setProperty('--reward-rank-first',safe.first);
      root.style.setProperty('--reward-rank-second',safe.second);
      root.style.setProperty('--reward-rank-third',safe.third);
      root.style.setProperty('--reward-rank-other',safe.other);
      let style=document.getElementById('wikiRewardRankCustomColors');
      if(!style){style=document.createElement('style');style.id='wikiRewardRankCustomColors';document.head.appendChild(style);}
      style.textContent=`
        .reward-ranked-item.reward-place-gold{border-color:color-mix(in srgb,var(--reward-rank-first) 58%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-first) 25%,transparent),color-mix(in srgb,var(--reward-rank-first) 7%,transparent) 64%,transparent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--reward-rank-first) 12%,transparent)!important}
        .reward-ranked-item.reward-place-gold .reward-rank{background:color-mix(in srgb,var(--reward-rank-first) 35%,#101827)!important;border-right-color:color-mix(in srgb,var(--reward-rank-first) 25%,transparent)!important;color:color-mix(in srgb,var(--reward-rank-first) 72%,white)!important}
        .reward-ranked-item.reward-place-gold .reward-rank-number,.reward-ranked-item.reward-place-gold .reward-value{color:color-mix(in srgb,var(--reward-rank-first) 68%,white)!important}
        .reward-ranked-item.reward-place-silver{border-color:rgba(148,163,184,.42)!important;background:rgba(15,23,42,.42)!important;box-shadow:none!important}
        .reward-ranked-item.reward-place-silver .reward-rank{background:color-mix(in srgb,var(--reward-rank-second) 32%,#101827)!important;border-right-color:color-mix(in srgb,var(--reward-rank-second) 25%,transparent)!important;color:color-mix(in srgb,var(--reward-rank-second) 68%,white)!important}
        .reward-ranked-item.reward-place-silver .reward-rank-number,.reward-ranked-item.reward-place-silver .reward-value{color:color-mix(in srgb,var(--reward-rank-second) 68%,white)!important}
        .reward-ranked-item.reward-place-silver::before,.reward-ranked-item.reward-place-silver::after{background:none!important;background-image:none!important;box-shadow:none!important;filter:none!important;opacity:0!important;content:none!important}
        .reward-ranked-item.reward-place-bronze{border-color:color-mix(in srgb,var(--reward-rank-third) 58%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-third) 22%,transparent),color-mix(in srgb,var(--reward-rank-third) 6%,transparent) 64%,transparent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--reward-rank-third) 10%,transparent)!important}
        .reward-ranked-item.reward-place-bronze .reward-rank{background:color-mix(in srgb,var(--reward-rank-third) 33%,#101827)!important;border-right-color:color-mix(in srgb,var(--reward-rank-third) 25%,transparent)!important;color:color-mix(in srgb,var(--reward-rank-third) 70%,white)!important}
        .reward-ranked-item.reward-place-bronze .reward-rank-number,.reward-ranked-item.reward-place-bronze .reward-value{color:color-mix(in srgb,var(--reward-rank-third) 70%,white)!important}
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze){border-color:color-mix(in srgb,var(--reward-rank-other) 48%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-other) 15%,transparent),color-mix(in srgb,var(--reward-rank-other) 4%,transparent) 64%,transparent)!important}
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-rank{background:color-mix(in srgb,var(--reward-rank-other) 22%,#101827)!important;border-right-color:color-mix(in srgb,var(--reward-rank-other) 20%,transparent)!important}
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-rank-number,.reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-value{color:color-mix(in srgb,var(--reward-rank-other) 60%,#e2e8f0)!important}
        /* Полный цветовой акцент сохраняется и при наведении. */
        .reward-ranked-item.reward-place-gold:hover{border-color:color-mix(in srgb,var(--reward-rank-first) 65%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-first) 21%,transparent),color-mix(in srgb,var(--reward-rank-first) 7%,transparent) 64%,transparent)!important;box-shadow:0 8px 22px color-mix(in srgb,var(--reward-rank-first) 14%,transparent)!important}
        .reward-ranked-item.reward-place-silver:hover{border-color:rgba(148,163,184,.58)!important;background:rgba(15,23,42,.55)!important;box-shadow:none!important;filter:none!important}
        .reward-ranked-item.reward-place-bronze:hover{border-color:color-mix(in srgb,var(--reward-rank-third) 65%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-third) 21%,transparent),color-mix(in srgb,var(--reward-rank-third) 7%,transparent) 64%,transparent)!important;box-shadow:0 8px 22px color-mix(in srgb,var(--reward-rank-third) 14%,transparent)!important}
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze):hover{border-color:color-mix(in srgb,var(--reward-rank-other) 65%,#263244)!important;background:linear-gradient(105deg,color-mix(in srgb,var(--reward-rank-other) 21%,transparent),color-mix(in srgb,var(--reward-rank-other) 7%,transparent) 64%,transparent)!important;box-shadow:0 8px 22px color-mix(in srgb,var(--reward-rank-other) 14%,transparent)!important}
        /* Убираем отдельную квадратную подложку за цифрой места. */
        /* Номер места остаётся в своей колонке, но все вложенные подложки полностью отключены. */
        .reward-ranked-item .reward-rank,
        .reward-ranked-item .reward-rank-number,
        .reward-ranked-item.reward-place-gold .reward-rank,
        .reward-ranked-item.reward-place-gold .reward-rank-number,
        .reward-ranked-item.reward-place-silver .reward-rank,
        .reward-ranked-item.reward-place-silver .reward-rank-number,
        .reward-ranked-item.reward-place-bronze .reward-rank,
        .reward-ranked-item.reward-place-bronze .reward-rank-number,
        .reward-ranked-item.reward-place-standard .reward-rank,
        .reward-ranked-item.reward-place-standard .reward-rank-number{background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border:0!important;border-right:0!important;border-radius:0!important;outline:0!important;min-width:0!important;min-height:0!important;width:auto!important;height:auto!important;padding:0!important;margin:0!important}
        .reward-ranked-item .reward-rank{display:flex!important;align-items:center!important;justify-content:center!important;align-self:stretch!important;grid-column:1!important}
        .reward-ranked-item .reward-rank-number{display:flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important}
        /* FIX: non-prize ranks had a more-specific theme rule that restored the tile.
           Match that selector's specificity and override it after the rank accent rules. */
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-rank,
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze):hover .reward-rank {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
          border: 0 !important;
          border-right: 0 !important;
          outline: 0 !important;
          border-radius: 0 !important;
        }
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-rank-number,
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze):hover .reward-rank-number {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
          border: 0 !important;
          outline: 0 !important;
          border-radius: 0 !important;
        }
        /* Подзаголовок (арка) тоже следует цвету соответствующего места. */
        .reward-ranked-item.reward-place-gold .reward-item-arc{color:color-mix(in srgb,var(--reward-rank-first) 74%,#e2e8f0)!important}
        .reward-ranked-item.reward-place-silver .reward-item-arc{color:color-mix(in srgb,var(--reward-rank-second) 72%,#e2e8f0)!important}
        .reward-ranked-item.reward-place-bronze .reward-item-arc{color:color-mix(in srgb,var(--reward-rank-third) 74%,#e2e8f0)!important}
        .reward-ranked-item:not(.reward-place-gold):not(.reward-place-silver):not(.reward-place-bronze) .reward-item-arc{color:color-mix(in srgb,var(--reward-rank-other) 68%,#94a3b8)!important}
      `;
    }
    /* Пересчёт акцентов сначала снимает inline-цвета, потом красит заново; если между этим браузер пересчитал стили, плашки и рамки «проигрывали» transition туда-обратно (пульсация). На время пересчёта transitions отключены. */
    function applyAccentSettings(){
      const h=document.documentElement;h.classList.add('wk-acc-busy');
      try{return applyAccentSettingsCore();}
      finally{clearTimeout(window.__wkAccBusyT);window.__wkAccBusyT=setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.remove('wk-acc-busy'))),80);}
    }
    function applyAccentSettingsCore(){
      // Migrate the former shared `type::` palette into a dedicated `useful::` palette.
      // This runs during normal startup/apply, not while the editor DOM is being built.
      // Existing colors are copied once and never overwrite a user's newer Useful color.
      try {
        const usefulRecords = typeof allRecords === 'function' ? allRecords('useful') : (usefulArticles || []);
        const fruitRecords = typeof allRecords === 'function' ? allRecords('fruit') : (fruits || []);
        const seenUsefulTypes = new Map();
        const fruitTypeNames = new Set();
        const splitTypeNames = raw => String(raw ?? '').split(/[,;\n\r]+/).map(v=>v.trim()).filter(Boolean);
        fruitRecords.forEach(record => {
          const raw = typeof rawValue === 'function' ? rawValue(record, 'type') : record.type;
          splitTypeNames(raw).forEach(value => fruitTypeNames.add(value.replace(/\s+/g,' ').trim().toLocaleLowerCase('ru')));
        });
        usefulRecords.forEach(record => {
          const raw = typeof rawValue === 'function' ? rawValue(record, 'type') : record.type;
          splitTypeNames(raw).forEach(value=>{
            if(value==='Нет'||value==='-')return;
            const key=value.replace(/\s+/g,' ').trim().toLocaleLowerCase('ru');
            if(!seenUsefulTypes.has(key))seenUsefulTypes.set(key,value);
          });
        });
        seenUsefulTypes.forEach(value=>{
          const usefulKey='useful::'+value, legacyKey='type::'+value;
          if(!/^#[\da-f]{6}$/i.test(String(accentSettings?.[usefulKey]||'')) && /^#[\da-f]{6}$/i.test(String(accentSettings?.[legacyKey]||''))) {
            accentSettings[usefulKey]=String(accentSettings[legacyKey]).toLowerCase();
          }
          // If a type belongs only to Useful, remove its former shared key so it
          // no longer appears in the Devil Fruit palette or colors unrelated items.
          if(!fruitTypeNames.has(value.replace(/\s+/g,' ').trim().toLocaleLowerCase('ru')) && Object.prototype.hasOwnProperty.call(accentSettings,legacyKey)) {
            delete accentSettings[legacyKey];
          }
        });
        // Arcs no longer have independent colors; they inherit the current saga color.
        Object.keys(accentSettings||{}).forEach(key=>{if(key.startsWith('arc::'))delete accentSettings[key];});
      } catch (e) { console.warn('Не удалось перенести старые цветовые настройки:',e); }
      // Make the current, editor-managed palette available to card/filter renderers.
      // This is more reliable than reading a stale baked palette or guessing by CSS class.
      try { window.__wikiActiveAccentSettings = { ...(accentSettings || {}) }; } catch (e) {}
      // Обновляем не только плашку, но и всю карточку, к которой она относится.
      // До изменения восстанавливаем оригинальные inline-стили, чтобы удаление
      // акцента действительно возвращало встроенную палитру вики.
      const properties = ['border-color','border-left-color','background','background-image','background-color','box-shadow','color','--glow-color','--user-accent','--catalog-accent','--catalog-accent-rgb','--fruit-card-accent','--fruit-card-rgb','--article-accent','--fruit-accent','--useful-accent','--status-accent','--story-accent','--story-accent-rgb','--story-movie-accent','--story-movie-accent-rgb'];
      document.querySelectorAll('[data-wiki-accent-managed="1"]').forEach(el=>{
        const original=el.__wikiAccentOriginal;
        if(original){
          properties.forEach(prop=>{
            const v=original[prop];
            if(v && v.value) el.style.setProperty(prop,v.value,v.priority||'');
            else el.style.removeProperty(prop);
          });
        } else {
          // Exported HTML serializes inline accent styles but not JS expando snapshots.
          // Clear transient styles from a previous export so the current embedded palette can repaint them.
          properties.forEach(prop=>el.style.removeProperty(prop));
        }
        el.removeAttribute('data-wiki-accent-managed');
        el.removeAttribute('data-wiki-accent');
      });

      const __nm=window.__wikiNormMemo||(window.__wikiNormMemo=new Map());
      const norm=v=>{const k=String(v??'');if(k.length>4096)return k.replace(/\s+/g,' ').trim().toLocaleLowerCase('ru');let r=__nm.get(k);if(r===undefined){r=k.replace(/\s+/g,' ').trim().toLocaleLowerCase('ru');if(__nm.size>4000)__nm.clear();__nm.set(k,r);}return r;};
      const values=v=>String(v??'').split(',').map(x=>x.trim()).filter(Boolean);
      const colorRGB=color=>{
        const m=String(color||'').match(/^#([\da-f]{3}|[\da-f]{6})$/i);
        if(!m) return [167,139,250];
        let h=m[1];
        if(h.length===3) h=h.split('').map(x=>x+x).join('');
        return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
      };
      const rgba=(color,a)=>{const c=colorRGB(color);return `rgba(${c[0]},${c[1]},${c[2]},${a})`;};
      const remember=el=>{
        if(!el || !el.style || el.__wikiAccentOriginal) return;
        const original={};
        properties.forEach(prop=>original[prop]={value:el.style.getPropertyValue(prop),priority:el.style.getPropertyPriority(prop)});
        el.__wikiAccentOriginal=original;
      };
      const mark=(el,key)=>{
        if(!el) return;
        remember(el);
        el.dataset.wikiAccentManaged='1';
        el.dataset.wikiAccent=key;
      };
      const paintCard=(el,color,key)=>{
        if(!el) return;
        mark(el,key);
        const rgb = colorRGB(color).join(', ');
        const isMovieAccent = el.classList.contains('saga-movies') || norm(key) === norm('saga::Полнометражные фильмы');
        // Radial center-to-edge treatment is intentionally limited to the actual
        // Devil Fruit catalog grid. Favorites, story cards and other catalog tabs
        // keep their existing accent gradients.
        const isFruitGridCard = el.classList.contains('fruit-grid-card') && !!el.closest('#fruitsSection');
        const fruitGridGradient = (hover = false) => {
          // Важно: цвет передаётся из конкретного ключа type::..., а не общий
          // цвет каталога. Центр градиента остаётся в верхней зоне с фотографией;
          // широкий овал оставляет цветной ореол видимым по краям фото и за текстом.
          const whiteCore = hover ? .14 : .10;
          const whiteSoft = hover ? .055 : .035;
          const core = hover ? .58 : .46;
          const mid = hover ? .40 : .31;
          const soft = hover ? .22 : .16;
          const edge = hover ? .07 : .045;
          return `radial-gradient(ellipse 115% 78% at 50% 24%, rgba(255,255,255,${whiteCore}) 0%, rgba(255,255,255,${whiteSoft}) 18%, transparent 40%), radial-gradient(ellipse 115% 78% at 50% 24%, ${rgba(color,core)} 0%, ${rgba(color,mid)} 27%, ${rgba(color,soft)} 51%, ${rgba(color,edge)} 76%, rgba(5,8,16,.985) 100%)`;
        };
        el.style.setProperty('--user-accent',color,'important');
        // Keep the fruit-card variables separate from generic catalog accents.
        // This prevents older shared gradients or mobile overrides from making
        // every fruit card fall back to the Paramecia hue.
        if (isFruitGridCard) {
          el.style.setProperty('--fruit-card-accent',color,'important');
          el.style.setProperty('--fruit-card-rgb',rgb,'important');
        }
        // Both hex and RGB-channel variables are saved. RGB channels are used by
        // gradients because some mobile WebViews do not support color-mix().
        el.style.setProperty('--catalog-accent',color,'important');
        el.style.setProperty('--catalog-accent-rgb',rgb,'important');
        el.style.setProperty('--glow-color',rgba(color,.66),'important');
        if (el.classList.contains('story-saga-item')) {
          el.style.setProperty('--story-accent', color, 'important');
          el.style.setProperty('--story-accent-rgb', rgb, 'important');
        }
        if (isMovieAccent) {
          el.style.setProperty('--story-movie-accent', color, 'important');
          el.style.setProperty('--story-movie-accent-rgb', rgb, 'important');
        }
        /* v598: карточки каталогов (персонажи, плоды, полезное, награды, карточки каюты) красит тема redesign по переменным (--catalog-accent и др.). Раньше менеджер акцентов ставил inline-фон/тень, а тема тут же снимала их — отсюда пульсация всего списка. */
        if(el.matches&&el.matches('#characterList .character-item,#fruitsList .fruit-item,#usefulList .useful-item,#rewardsList .reward-ranked-item,.cabin-media-card,.favorite-category-folder')){
          if(el.__wikiAccentHoverEnter){el.removeEventListener('pointerenter',el.__wikiAccentHoverEnter);el.__wikiAccentHoverEnter=null;}
          if(el.__wikiAccentHoverLeave){el.removeEventListener('pointerleave',el.__wikiAccentHoverLeave);el.__wikiAccentHoverLeave=null;}
          return;
        }
        // Use a real RGB-variable gradient for movie cards and set both shorthand
        // `background` and `background-image`. This beats mobile theme rules that
        // use `background: ... !important` and avoids unsupported color-mix().
        const baseBg = isMovieAccent
          ? `linear-gradient(108deg, rgba(var(--story-movie-accent-rgb, ${rgb}), .50) 0%, rgba(var(--story-movie-accent-rgb, ${rgb}), .24) 38%, rgba(var(--story-movie-accent-rgb, ${rgb}), .065) 86%)`
          : isFruitGridCard
            ? fruitGridGradient(false)
            : `linear-gradient(108deg, ${rgba(color,.42)} 0%, ${rgba(color,.17)} 38%, ${rgba(color,.035)} 86%)`;
        el.style.setProperty('background',baseBg,'important');
        el.style.setProperty('background-image',baseBg,'important');
        el.style.setProperty('border-color','transparent','important');
        el.style.setProperty('border-left-color','transparent','important');
        el.style.setProperty('box-shadow',
          `0 7px 22px ${rgba(color,.13)}`,
          'important');
        if(el.__wikiAccentHoverEnter) el.removeEventListener('pointerenter',el.__wikiAccentHoverEnter);
        if(el.__wikiAccentHoverLeave) el.removeEventListener('pointerleave',el.__wikiAccentHoverLeave);
        const baseShadow=`0 7px 22px ${rgba(color,.13)}`;
        const hoverBg = isMovieAccent
          ? `linear-gradient(108deg, rgba(var(--story-movie-accent-rgb, ${rgb}), .64) 0%, rgba(var(--story-movie-accent-rgb, ${rgb}), .34) 42%, rgba(var(--story-movie-accent-rgb, ${rgb}), .10) 88%)`
          : isFruitGridCard
            ? fruitGridGradient(true)
            : `linear-gradient(108deg, ${rgba(color,.58)} 0%, ${rgba(color,.27)} 42%, ${rgba(color,.07)} 88%)`;
        const hoverShadow=`0 9px 26px ${rgba(color,.24)}`;
        el.__wikiAccentHoverEnter=()=>{
          el.style.setProperty('background',hoverBg,'important');
          el.style.setProperty('background-image',hoverBg,'important');
          el.style.setProperty('box-shadow',hoverShadow,'important');
          el.style.setProperty('border-color','transparent','important');
        };
        el.__wikiAccentHoverLeave=()=>{
          el.style.setProperty('background',baseBg,'important');
          el.style.setProperty('background-image',baseBg,'important');
          el.style.setProperty('box-shadow',baseShadow,'important');
          el.style.setProperty('border-color','transparent','important');
        };
        el.addEventListener('pointerenter',el.__wikiAccentHoverEnter);
        el.addEventListener('pointerleave',el.__wikiAccentHoverLeave);
      };
      const paintBadge=(el,color,key)=>{
        if(!el) return;
        mark(el,key);
        const category = String(key || '').split('::')[0];
        el.style.setProperty('--status-accent',color,'important');
        if (category === 'type') el.style.setProperty('--fruit-accent',color,'important');
        if (category === 'useful') el.style.setProperty('--useful-accent',color,'important');
        if (category === 'saga') el.style.setProperty('--story-accent',color,'important');
        el.style.setProperty('--user-accent',color,'important');
        el.style.setProperty('--catalog-accent',color,'important');
        /* v541: кнопки-фильтры статусов (редизайн) красятся только стилями страницы: inline-цвет то появлялся, то снимался при каждом пересчёте акцентов, и кнопки мигали */
        if(el.classList&&el.classList.contains('status-stat-button')) return;
        /* v569: плашки статусов/типов красятся стилями страницы через --status-accent; inline-цвет то ставился, то снимался (articles-redesign clean), отсюда мигание */
        if(el.classList&&(el.classList.contains('character-status-badge')||el.classList.contains('fruit-type-badge')||el.classList.contains('useful-type-badge'))) return;
        el.style.setProperty('color',color,'important');
        el.style.setProperty('border-color',rgba(color,.92),'important');
        el.style.setProperty('background-color',rgba(color,.16),'important');
        el.style.setProperty('box-shadow',`0 0 10px ${rgba(color,.13)}`,'important');
      };
      const titleOf=el=>norm(el.querySelector('.character-name')?.textContent||'').replace(/^арка\s*:\s*/,'');
      let __storyIdx=null,__charIdx=null;
      const storyByName=name=>{if(!__storyIdx){__storyIdx=new Map();storyArcs.forEach(x=>{const k=norm(x.name);if(!__storyIdx.has(k))__storyIdx.set(k,x);});}return __storyIdx.get(norm(name));};
      const charByName=name=>{if(!__charIdx){__charIdx=new Map();characters.forEach(x=>{const k=norm(x.name);if(!__charIdx.has(k))__charIdx.set(k,x);});}return __charIdx.get(norm(name));};
      const getStorySaga=el=>{
        if(!el) return '';
        const explicitSaga = String(el.dataset?.storySaga || '').replace(/\s+/g, ' ').trim();
        if(explicitSaga) return explicitSaga;
        if(el.classList.contains('story-saga-folder')) return titleOf(el);
        // Cards inside an accordion inherit the saga from their visible parent
        // folder. This is more reliable than resolving a film by its title/ID,
        // which can differ between imported data sets and generated DOM.
        const group = el.closest?.('.story-saga-group');
        const parentFolder = group?.querySelector('.story-saga-folder');
        if (parentFolder && parentFolder !== el) return titleOf(parentFolder);
        const arcId = String(el.dataset?.storyArcId || '').trim();
        const arcById = arcId ? storyArcs.find(x => String(x.id) === arcId) : null;
        return (arcById || storyByName(titleOf(el)))?.saga || '';
      };
      const getRewardForCard=el=>{
        const name=norm(el.querySelector('.character-name')?.textContent||'');
        const arc=norm(el.querySelector('.reward-item-arc')?.textContent||'');
        return (rewards||[]).find(r=>{
          const c=characterMap[r.character_id];
          if(!c || norm(c.name)!==name) return false;
          if(arc && norm(r.arc) && !arc.includes(norm(r.arc)) && !norm(r.arc).includes(arc)) return false;
          return true;
        });
      };

      // Each status receives its own deterministic class and live CSS variable.
      // This follows the method that made Captain consistent, but derives every
      // status color from the editor palette rather than hard-coding one status.
      const namedStatusNames = new Map();
      const addStatusName = value => {
        const clean = String(value ?? '').replace(/\s+/g, ' ').trim();
        if (!clean || clean === 'Нет' || clean === '-') return;
        const key = norm(clean);
        if (!namedStatusNames.has(key)) namedStatusNames.set(key, clean);
      };
      Object.keys(accentSettings || {}).forEach(key => {
        if (key.startsWith('status::')) addStatusName(key.slice('status::'.length));
      });
      (typeof allRecords === 'function' ? allRecords('character') : (characters || [])).forEach(character => values(character.status).forEach(addStatusName));
      document.querySelectorAll('.character-status-badge').forEach(badge => addStatusName(badge.textContent));
      document.querySelectorAll('button[data-status]').forEach(button => addStatusName(button.dataset.status));

      const cssQuote = value => String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\n\r]/g, ' ');
      const statusRules = [];
      for (const statusName of namedStatusNames.values()) {
        const statusKey = 'status::' + statusName;
        let statusColor = accentSettings?.[statusKey];
        if (!/^#[\da-f]{6}$/i.test(String(statusColor || ''))) statusColor = getCharacterStatusAccent(statusName);
        if (!/^#[\da-f]{6}$/i.test(String(statusColor || ''))) statusColor = '#d8b45a';
        statusColor = String(statusColor).toLowerCase();
        const className = getCharacterStatusClass(statusName);
        const badgeClass = className.replace(/^status-/, 'status-badge-');
        const namedVariable = wikiNamedAccentVariable('status', statusName);
        const quotedName = cssQuote(statusName);
        const border = rgba(statusColor, .66);
        const badgeBorder = rgba(statusColor, .92);
        const badgeBg = rgba(statusColor, .16);
        const baseBg = `linear-gradient(108deg, ${rgba(statusColor,.42)} 0%, ${rgba(statusColor,.17)} 38%, ${rgba(statusColor,.035)} 86%)`;
        const cardSelector = `#charactersSection #characterList .character-status-item.${className}, #favoritesSection #favoritesList .character-status-item.${className}, #favoritesSection #recentVisitsList .character-status-item.${className}`;
        statusRules.push(`${cardSelector}{${namedVariable}:${statusColor}!important;--status-accent:var(${namedVariable})!important;--user-accent:var(${namedVariable})!important;--catalog-accent:var(${namedVariable})!important;--glow-color:${rgba(statusColor,.66)}!important;border-color:${border}!important;border-left-color:var(${namedVariable})!important;background-color:${rgba(statusColor,.06)}!important;background-image:${baseBg}!important;box-shadow:0 0 0 1px ${rgba(statusColor,.15)},0 7px 22px ${rgba(statusColor,.13)}!important}`);
        statusRules.push(`#charactersSection #characterList .character-status-badge.${badgeClass},#favoritesSection #favoritesList .character-status-badge.${badgeClass},#favoritesSection #recentVisitsList .character-status-badge.${badgeClass}{${namedVariable}:${statusColor}!important;--status-accent:var(${namedVariable})!important;--user-accent:var(${namedVariable})!important;--catalog-accent:var(${namedVariable})!important;color:var(${namedVariable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(statusColor,.13)}!important}`);
        statusRules.push(`#charactersSection #stats .status-stat-button[data-status="${quotedName}"],#charactersSection .status-stat-button[data-status="${quotedName}"]{${namedVariable}:${statusColor}!important;--status-accent:var(${namedVariable})!important;--user-accent:var(${namedVariable})!important;--catalog-accent:var(${namedVariable})!important;color:var(${namedVariable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(statusColor,.13)}!important}`);
      }
      const addName = (map, raw) => {
        const clean = String(raw ?? '').replace(/\s+/g, ' ').trim();
        if (!clean || clean === 'Нет' || clean === '-') return;
        const key = norm(clean);
        if (!map.has(key)) map.set(key, clean);
      };
      const splitTypeValues = raw => (Array.isArray(raw) ? raw : String(raw ?? '').split(/[,;\n\r]+/))
        .map(value => String(value ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      const namedFruitTypes = new Map();
      const namedUsefulTypes = new Map();
      (typeof allRecords === 'function' ? allRecords('fruit') : (fruits || [])).forEach(record => splitTypeValues(record.type).forEach(value => addName(namedFruitTypes, value)));
      (typeof allRecords === 'function' ? allRecords('useful') : (usefulArticles || [])).forEach(record => getUsefulTypes(record.type).forEach(value => addName(namedUsefulTypes, value)));
      Object.keys(accentSettings || {}).forEach(key => {
        const separator = key.indexOf('::');
        if (separator < 0) return;
        const category = key.slice(0, separator);
        const value = key.slice(separator + 2);
        if (category === 'type') addName(namedFruitTypes, value);
        if (category === 'useful') addName(namedUsefulTypes, value);
      });
      document.querySelectorAll('.fruit-stat-button').forEach(button => {
        const value = button.dataset.fruitType || String(button.textContent || '').split(':')[0];
        addName(namedFruitTypes, value);
      });
      document.querySelectorAll('.fruit-type-badge').forEach(badge => addName(namedFruitTypes, badge.textContent));
      document.querySelectorAll('.useful-stat-button').forEach(button => {
        const value = button.dataset.usefulType || String(button.textContent || '').split(':')[0];
        addName(namedUsefulTypes, value);
      });
      document.querySelectorAll('.useful-type-badge').forEach(badge => addName(namedUsefulTypes, badge.textContent));

      const savedNamedColor = (category, value, fallback) => {
        const direct = accentSettings?.[`${category}::${value}`];
        if (/^#[\da-f]{6}$/i.test(String(direct || ''))) return String(direct).toLowerCase();
        const found = Object.entries(accentSettings || {}).find(([key, color]) => {
          const separator = key.indexOf('::');
          return separator >= 0 && key.slice(0, separator) === category && norm(key.slice(separator + 2)) === norm(value) && /^#[\da-f]{6}$/i.test(String(color || ''));
        });
        if (found) return String(found[1]).toLowerCase();
        const guessed = typeof fallback === 'function' ? fallback(value) : '#d8b45a';
        return /^#[\da-f]{6}$/i.test(String(guessed || '')) ? String(guessed).toLowerCase() : '#d8b45a';
      };
      const categoryRules = [];
      for (const value of namedFruitTypes.values()) {
        const color = savedNamedColor('type', value, getFruitTypeAccent);
        // Keep explicit CSS variables for the three canonical Devil Fruit types
        // synchronized with the same editable palette used by badges and cards.
        const canonicalFruitVar = ({'парамеция':'param','зоан':'zoan','логия':'logia'})[norm(value)];
        if (canonicalFruitVar) {
          document.documentElement.style.setProperty(`--fruit-type-${canonicalFruitVar}-color`, color, 'important');
          document.documentElement.style.setProperty(`--fruit-type-${canonicalFruitVar}-rgb`, colorRGB(color).join(', '), 'important');
        }
        const className = fruitTypeClass(value);
        const variable = wikiNamedAccentVariable('fruit', value);
        const quoted = cssQuote(value);
        const bg = `linear-gradient(108deg, ${rgba(color,.42)} 0%, ${rgba(color,.17)} 38%, ${rgba(color,.035)} 86%)`;
        // Default stylesheet for the fruit catalog grid, including first paint
        // before inline accent restoration runs. Keep the same hue per fruit type.
        const fruitGridBg = `radial-gradient(ellipse 115% 78% at 50% 24%, rgba(255,255,255,.10) 0%, rgba(255,255,255,.035) 18%, transparent 40%), radial-gradient(ellipse 115% 78% at 50% 24%, ${rgba(color,.46)} 0%, ${rgba(color,.31)} 27%, ${rgba(color,.16)} 51%, ${rgba(color,.045)} 76%, rgba(5,8,16,.985) 100%)`;
        const border = rgba(color,.58);
        const badgeBorder = rgba(color,.92);
        const badgeBg = rgba(color,.16);
        const glow = rgba(color,.66);
        const shadow = `0 7px 22px ${rgba(color,.13)}`;
        categoryRules.push(`.fruit-item.fruit-border-${className},.fruit-favorite-item.fruit-border-${className}{${variable}:${color}!important;--fruit-accent:var(${variable})!important;--user-accent:var(${variable})!important;--catalog-accent:var(${variable})!important;--glow-color:${glow}!important;border-color:${border}!important;border-left-color:var(${variable})!important;background-image:${bg}!important;box-shadow:${shadow}!important}`);
        categoryRules.push(`#fruitsSection #fruitsList .fruit-grid-card.fruit-border-${className}{${variable}:${color}!important;--fruit-card-accent:${color}!important;--fruit-card-rgb:${colorRGB(color).join(', ')}!important;--fruit-accent:var(${variable})!important;--user-accent:var(${variable})!important;--catalog-accent:var(${variable})!important;--catalog-accent-rgb:${colorRGB(color).join(', ')}!important;--glow-color:${glow}!important;border-color:${border}!important;border-left-color:var(${variable})!important;background:${fruitGridBg}!important;background-image:${fruitGridBg}!important;box-shadow:${shadow}!important}`);
        categoryRules.push(`.fruit-type-badge.fruit-type-${className}{${variable}:${color}!important;--fruit-accent:var(${variable})!important;--user-accent:var(${variable})!important;color:var(${variable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(color,.13)}!important}`);
        categoryRules.push(`#fruitsSection .fruit-stat-button.${className}[data-fruit-type="${quoted}"],#fruitsSection .fruit-stat-button.${className}{${variable}:${color}!important;--fruit-accent:var(${variable})!important;--user-accent:var(${variable})!important;--catalog-accent:var(${variable})!important;color:var(${variable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(color,.13)}!important}`);
      }
      for (const value of namedUsefulTypes.values()) {
        const color = savedNamedColor('useful', value, usefulTypeAccent);
        const className = usefulTypeClass(value);
        const variable = wikiNamedAccentVariable('useful', value);
        const quoted = cssQuote(value);
        const bg = `linear-gradient(108deg, ${rgba(color,.42)} 0%, ${rgba(color,.17)} 38%, ${rgba(color,.035)} 86%)`;
        const border = rgba(color,.58);
        const badgeBorder = rgba(color,.92);
        const badgeBg = rgba(color,.16);
        const glow = rgba(color,.66);
        const shadow = `0 7px 22px ${rgba(color,.13)}`;
        categoryRules.push(`.useful-item.${className},.useful-favorite-item.${className}{${variable}:${color}!important;--useful-accent:var(${variable})!important;--user-accent:var(${variable})!important;--catalog-accent:var(${variable})!important;--glow-color:${glow}!important;border-color:${border}!important;border-left-color:var(${variable})!important;background-image:${bg}!important;box-shadow:${shadow}!important}`);
        categoryRules.push(`.useful-type-badge.${className}{${variable}:${color}!important;--useful-accent:var(${variable})!important;--user-accent:var(${variable})!important;color:var(${variable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(color,.13)}!important}`);
        categoryRules.push(`#usefulSection .useful-stat-button.${className},.useful-stat-button.${className}{${variable}:${color}!important;--useful-accent:var(${variable})!important;--user-accent:var(${variable})!important;--catalog-accent:var(${variable})!important;color:var(${variable})!important;border-color:${badgeBorder}!important;background-color:${badgeBg}!important;box-shadow:0 0 10px ${rgba(color,.13)}!important}`);
      }
      let namedStatusStyle = document.getElementById('wiki-named-accent-rules') || document.getElementById('wiki-named-status-accent-rules');
      if (!namedStatusStyle) namedStatusStyle = document.createElement('style');
      namedStatusStyle.id = 'wiki-named-accent-rules';
      { const css = statusRules.concat(categoryRules).join('\n'); if (namedStatusStyle.textContent !== css) namedStatusStyle.textContent = css; }
      // Keep generated rules outside the observed body subtree; avoiding body mutations prevents observer loops.
      (document.head || document.body).appendChild(namedStatusStyle);

      // Status: update the matching status pill AND the entire character card.
      // Exact badge matching avoids accidental changes to combined statuses.
      const entries=Object.entries(accentSettings || {}).sort((a,b)=>{
        const rank={status:0,type:1,useful:2,saga:3};
        return (rank[a[0].split('::')[0]]??9)-(rank[b[0].split('::')[0]]??9);
      });
      for(const [key,savedColor] of entries){
        const color = savedColor;
        const bits=key.split('::'), cat=bits.shift(), val=bits.join('::').trim();
        if(!val || !/^#[\da-f]{6}$/i.test(String(color))) continue;
        const valueNorm=norm(val);

        if(cat==='status'){
          document.querySelectorAll('.character-status-badge').forEach(badge=>{
            if(norm(badge.textContent)!==valueNorm) return;
            paintBadge(badge,color,key);
            const card=badge.closest('.character-status-item')||badge.closest('.character-item');
            paintCard(card,color,key);
          });
          document.querySelectorAll('button[data-status]').forEach(button=>{
            if(norm(button.dataset.status)===valueNorm) paintBadge(button,color,key);
          });
        }

        if(cat==='type'){
          // Devil Fruit types use only the fruit palette.
          document.querySelectorAll('.fruit-type-badge,.fruit-type').forEach(badge=>{
            if(norm(badge.textContent)!==valueNorm) return;
            paintBadge(badge,color,key);
            const card=badge.closest('.fruit-item,.character-item');
            paintCard(card,color,key);
          });
          document.querySelectorAll('.fruit-stat-button').forEach(button=>{
            const label=norm(button.textContent).split(':')[0];
            if(label===valueNorm) paintBadge(button,color,key);
          });
        }

        if(cat==='useful'){
          // Useful categories have their own keys and never share colors with fruit types.
          document.querySelectorAll('.useful-type-badge,.useful-type').forEach(badge=>{
            if(norm(badge.textContent)!==valueNorm) return;
            paintBadge(badge,color,key);
            const card=badge.closest('.useful-item,.useful-favorite-item,.character-item');
            paintCard(card,color,key);
          });
          document.querySelectorAll('.useful-stat-button').forEach(button=>{
            const label=norm(button.textContent).split(':')[0];
            if(label===valueNorm) paintBadge(button,color,key);
          });
        }

        if(cat==='saga'){
          document.querySelectorAll('.story-saga-item').forEach(card=>{
            if(norm(getStorySaga(card))===valueNorm) {
              paintCard(card,color,key);
              // Paint the count/metadata pill explicitly with rgba() values.
              // This avoids losing its accent in mobile engines without color-mix().
              card.querySelectorAll('.story-count-badge').forEach(badge=>paintBadge(badge,color,key));
            }
          });
          // Награды используют независимую палитру по месту в рейтинге.
          // Акценты саг не должны перекрашивать карточки наград.
          const storyArticle=document.querySelector('#storyArticle');
          if(storyArticle && storyArticle.style.display!=='none'){
            const heading=storyArticle.querySelector('h1')?.textContent||'';
            const arc=storyByName(heading);
            if(arc && norm(arc.saga)===valueNorm){
              mark(storyArticle,key);
              storyArticle.style.setProperty('--article-accent',color,'important');
              storyArticle.style.setProperty('--glow-color',rgba(color,.66),'important');
            }
          }
        }

        // Legacy arc:: values are intentionally ignored. Arc cards and arc details
        // inherit their saga's current palette via getSagaAccent().
      }

      // Detail views get the same accent as their corresponding list cards.
      const activeHeading=id=>document.querySelector(`#${id} h1`)?.textContent?.trim()||'';
      const visible=(id)=>{const el=document.getElementById(id);return !!el&&getComputedStyle(el).display!=='none';};
      if(visible('characterArticle')){
        const ch=charByName(activeHeading('characterArticle'));
        if(ch) for(const [key,color] of entries){const [cat,...rest]=key.split('::');if(cat==='status'&&values(ch.status).some(v=>norm(v)===norm(rest.join('::')))){const el=document.getElementById('characterArticle');mark(el,key);el.style.setProperty('--article-accent',color,'important');break;}}
      }
      if(visible('fruitArticle')){
        const title=activeHeading('fruitArticle'), fruit=(fruits||[]).find(x=>norm(x.name)===norm(title));
        if(fruit) for(const [key,color] of entries){const [cat,...rest]=key.split('::');if(cat==='type'&&norm(fruit.type)===norm(rest.join('::'))){const el=document.getElementById('fruitArticle');mark(el,key);el.style.setProperty('--article-accent',color,'important');break;}}
      }
      if(visible('usefulArticle')){
        const title=activeHeading('usefulArticle'), article=(usefulArticles||[]).find(x=>norm(x.name)===norm(title));
        if(article) for(const [key,color] of entries){const [cat,...rest]=key.split('::');if(cat==='useful'&&getUsefulTypes(article.type).some(v=>norm(v)===norm(rest.join('::')))){const el=document.getElementById('usefulArticle');mark(el,key);el.style.setProperty('--article-accent',color,'important');break;}}
      }
    }
    // Used by later catalog renderers to reapply accents immediately after they
    // create fresh DOM nodes (important for mobile grid/accordion rendering).
    window.__wikiReapplyAccentSettings = function(){
      try { applyAccentSettings(); } catch (e) { console.warn('Не удалось повторно применить акценты:', e); }
    };
    
    function splitReferenceValues(value){
        if(Array.isArray(value))return value.map(v=>String(v??'').replace(/^[\[\]\s'"]+|[\[\]\s'"]+$/g,'')).filter(Boolean);
        return String(value??'').split(/[,;\n\r]+/).map(v=>v.replace(/^[\[\]\s'"]+|[\[\]\s'"]+$/g,'')).filter(Boolean);
    }
    function dataIssuesForRecord(type,record,excludeRecord=record){
        const issues=[];
        const add=(code,field,message,severity='error')=>issues.push({code,type,id:String(rawValue(record,'id')||''),title:getTitle(type,record),field,message,severity});
        const id=String(rawValue(record,'id')||'').trim();
        if(!id)add('empty-id','id','Не заполнен ID.');
        const sameType=allRecords(type).filter(x=>x!==excludeRecord);
        if(id&&sameType.some(x=>String(rawValue(x,'id')||'').trim()===id))add('duplicate-id','id','ID уже используется другой статьёй этого раздела.');
        const otherMatches=types.filter(t=>t!==type).flatMap(t=>allRecords(t).filter(x=>x!==excludeRecord&&String(rawValue(x,'id')||'').trim()===id).map(x=>({type:t,x})));
        if(id&&otherMatches.length)add('duplicate-id-global','id',`ID совпадает с ID в разделе «${collections[otherMatches[0].type].label}».`);
        const title=String(rawValue(record,'name')||'').trim();
        if(type!=='reward'&&!title&&!record.__wikiDraft)add('empty-title','name','Не заполнено название статьи.','warning');
        if(title&&sameType.some(x=>String(rawValue(x,'name')||'').trim().toLocaleLowerCase('ru')===title.toLocaleLowerCase('ru')))
            add('duplicate-title','name','В этом разделе есть статья с таким же названием без учёта регистра.','warning');

        // Build the resolvable ID set, replacing the saved version with a draft candidate when requested.
        const universe=types.flatMap(t=>allRecords(t).filter(x=>x!==excludeRecord).map(x=>({type:t,x}))).concat([{type,x:record}]);
        const idSet=new Set(universe.map(r=>String(rawValue(r.x,'id')||'').trim()).filter(Boolean));
        const typedIds=t=>new Set(universe.filter(r=>r.type===t).map(r=>String(rawValue(r.x,'id')||'').trim()).filter(Boolean));
        const checkRefs=(field,values,expectedType=null)=>{
            const valid=expectedType?typedIds(expectedType):idSet;
            splitReferenceValues(values).forEach(ref=>{if(!valid.has(ref))add('broken-reference',field,`Связанная запись «${ref}» не найдена${expectedType?` в разделе «${collections[expectedType].label}»`:''}.`);});
        };
        if(type==='character'){
            checkRefs('fruit_article_id',rawValue(record,'fruit_article_id'),'fruit');
            checkRefs('fruit2_article_id',rawValue(record,'fruit2_article_id'),'fruit');
        }
        if(type==='reward')checkRefs('character_id',rawValue(record,'character_id'),'character');
        if(type==='story')checkRefs('characters',rawValue(record,'characters'),'character');
        if(type==='fruit')checkRefs('owner',rawValue(record,'owner'),'character');
        checkRefs('connect',rawValue(record,'connect'));

        const imageFieldByType={character:'person_link',reward:'reward_image',fruit:'image',useful:'image',card:'image'};
        const imageField=imageFieldByType[type];
        if(imageField){
            const url=String(rawValue(record,imageField)||'').trim();
            if(url&&!/^(https?:\/\/|data:image\/|blob:|file:|\/|\.\.?\/)/i.test(url))add('invalid-image-url',imageField,'Ссылка на изображение не похожа на URL или локальный путь.','warning');
        }
        return issues;
    }
    function collectAllDataIssues(){
        const tid=x=>String(rawValue(x,'id')||'').trim();
        const byType={},allIds=new Set();
        types.forEach(t=>{const ids=new Map(),titles=new Map(),set=new Set();allRecords(t).forEach(x=>{const id=tid(x);if(id){ids.set(id,(ids.get(id)||0)+1);set.add(id);allIds.add(id);}const nm=String(rawValue(x,'name')||'').trim().toLocaleLowerCase('ru');titles.set(nm,(titles.get(nm)||0)+1);});byType[t]={ids,titles,set};});
        const fast=(type,record)=>{
            const issues=[];
            const add=(code,field,message,severity='error')=>issues.push({code,type,id:String(rawValue(record,'id')||''),title:getTitle(type,record),field,message,severity});
            const id=String(rawValue(record,'id')||'').trim(),bt=byType[type];
            if(!id)add('empty-id','id','Не заполнен ID.');
            if(id&&(bt.ids.get(id)||0)>1)add('duplicate-id','id','ID уже используется другой статьёй этого раздела.');
            if(id){const ot=types.find(t=>t!==type&&byType[t].ids.has(id));if(ot)add('duplicate-id-global','id',`ID совпадает с ID в разделе «${collections[ot].label}».`);}
            const title=String(rawValue(record,'name')||'').trim();
            if(type!=='reward'&&!title&&!record.__wikiDraft)add('empty-title','name','Не заполнено название статьи.','warning');
            if(title&&(bt.titles.get(title.toLocaleLowerCase('ru'))||0)>1)add('duplicate-title','name','В этом разделе есть статья с таким же названием без учёта регистра.','warning');
            const checkRefs=(field,values,expectedType=null)=>{
                const valid=expectedType?byType[expectedType].set:allIds;
                splitReferenceValues(values).forEach(ref=>{if(!valid.has(ref))add('broken-reference',field,`Связанная запись «${ref}» не найдена${expectedType?` в разделе «${collections[expectedType].label}»`:''}.`);});
            };
            if(type==='character'){checkRefs('fruit_article_id',rawValue(record,'fruit_article_id'),'fruit');checkRefs('fruit2_article_id',rawValue(record,'fruit2_article_id'),'fruit');}
            if(type==='reward')checkRefs('character_id',rawValue(record,'character_id'),'character');
            if(type==='story')checkRefs('characters',rawValue(record,'characters'),'character');
            if(type==='fruit')checkRefs('owner',rawValue(record,'owner'),'character');
            checkRefs('connect',rawValue(record,'connect'));
            const imageField={character:'person_link',reward:'reward_image',fruit:'image',useful:'image',card:'image'}[type];
            if(imageField){const url=String(rawValue(record,imageField)||'').trim();if(url&&!/^(https?:\/\/|data:image\/|blob:|file:|\/|\.\.?\/)/i.test(url))add('invalid-image-url',imageField,'Ссылка на изображение не похожа на URL или локальный путь.','warning');}
            return issues;
        };
        return types.flatMap(type=>allRecords(type).flatMap(record=>fast(type,record)))
            .sort((a,b)=>(a.severity==='error'?0:1)-(b.severity==='error'?0:1)||String(a.title).localeCompare(String(b.title),'ru'));
    }
    function supportsImageFilter(type){return ['character','reward','fruit','useful'].includes(type);}
    function hasRecordImage(type,record){const key={character:'person_link',reward:'reward_image',fruit:'image',useful:'image'}[type];if(type==='reward'&&!String(rawValue(record,'reward_image')||'').trim()){const cid=String(rawValue(record,'character_id')||'');const ch=cid&&allRecords('character').find(x=>String(rawValue(x,'id'))===cid);return !!(ch&&(String(rawValue(ch,'person_link')||'').trim()||String(rawValue(ch,'person2_link')||'').trim()));}if(type==='character'){if(String(rawValue(record,'person_link')||'').trim()||String(rawValue(record,'person2_link')||'').trim())return true;try{let ap=rawValue(record,'arc_photos');if(typeof ap==='string'){ap=ap.trim()?JSON.parse(ap):[];}if(ap&&!Array.isArray(ap))ap=Object.values(ap);return !!(ap&&ap.some(function(p){return p&&String(typeof p==='string'?p:(p.u||p.url||p.link||p.src||'')).trim();}));}catch(e){return false;}}return key?!!String(rawValue(record,key)||'').trim():true;}
    function hasRecordDescription(type,record){return ['character','story','fruit','useful'].includes(type)&&!!String(rawValue(record,'description')||'').trim();}
    function hasRecordLinks(type,record){
        const linked=splitReferenceValues(rawValue(record,'connect'));
        if(type==='character')linked.push(...splitReferenceValues(rawValue(record,'fruit_article_id')),...splitReferenceValues(rawValue(record,'fruit2_article_id')));
        if(type==='story')linked.push(...splitReferenceValues(rawValue(record,'characters')));
        if(type==='reward')linked.push(...splitReferenceValues(rawValue(record,'character_id')));
        if(type==='fruit')linked.push(...splitReferenceValues(rawValue(record,'owner')));
        return linked.length>0;
    }
    function recordMatchesManagerFilter(type,record,filter){
        switch(filter){
            case 'spoiler':return hasSpoilerFlags(record);
            case 'draft':return !!record.__wikiDraft;
            case 'issues':return dataIssuesForRecord(type,record,record).length>0;
            case 'no-image':return supportsImageFilter(type)&&!hasRecordImage(type,record);
            case 'no-description':return ['character','story','fruit','useful'].includes(type)&&!hasRecordDescription(type,record);
            case 'no-links':return !hasRecordLinks(type,record);
            default:return true;
        }
    }
    function renderDiagnosticsList(host){
        const issues=collectAllDataIssues();
        const q=(managerQuery||'').trim().toLocaleLowerCase('ru');
        const items=issues.filter(issue=>!q||[issue.title,issue.id,collections[issue.type].label,fieldLabels[issue.field]||issue.field,issue.message].join(' ').toLocaleLowerCase('ru').includes(q));
        const errors=items.filter(x=>x.severity==='error').length;
        host.innerHTML=`<div class="wiki-editor-diagnostics-summary"><strong>${issues.length?`Найдено проблем: ${issues.length}`:'Проблем не найдено'}</strong><span>${errors} критических · ${items.length-errors} предупреждений</span><small>Нажми на запись, чтобы открыть её. Связи и данные автоматически не изменяются.</small></div>`+(items.length?items.map(issue=>`<button type="button" class="wiki-editor-record wiki-editor-issue-record ${issue.severity==='error'?'is-error':'is-warning'}" data-diagnostic-type="${issue.type}" data-diagnostic-id="${escapeHTMLLocal(issue.id)}" data-diagnostic-field="${escapeHTMLLocal(issue.field)}"><span>${issue.severity==='error'?'⛔':'⚠️'} ${escapeHTMLLocal(issue.title)}<small>${escapeHTMLLocal(collections[issue.type].label)} · ${escapeHTMLLocal(issue.id||'(без ID)')} · ${escapeHTMLLocal(fieldLabels[issue.field]||issue.field)}<br>${escapeHTMLLocal(issue.message)}</small></span><span>›</span></button>`).join(''):'<div class="wiki-editor-empty">В выбранном поиске проблем нет.</div>');
        const meta=document.getElementById('wikiEditorListMeta');if(meta)meta.textContent=`Показано проблем: ${items.length}`;
        host.querySelectorAll('[data-diagnostic-id]').forEach(btn=>btn.addEventListener('click',()=>{
            activeType=btn.dataset.diagnosticType;editingId=btn.dataset.diagnosticId;managerDiagnosticsMode=false;managerAchievementsMode=false;managerSpoilerMode=false;settingsMode=false;managerFilter='all';
            const filter=document.getElementById('wikiEditorFilter');if(filter)filter.value='all';
            renderManagerTabs();renderManagerList();renderEditorForm();
            const field=Array.from(document.getElementById('wikiEditorForm')?.querySelectorAll('[data-editor-field]')||[]).find(el=>el.dataset.editorField===btn.dataset.diagnosticField);
            const section=field?.closest('.wiki-editor-section');if(section){section.classList.remove('collapsed');section.querySelector('[data-toggle-section]')?.setAttribute('aria-expanded','true');}
            field?.scrollIntoView({behavior:'smooth',block:'center'});if(field){field.classList.add('wiki-editor-field-problem-pulse');setTimeout(()=>field.classList.remove('wiki-editor-field-problem-pulse'),1400);}
        }));
    }
    function hasSpoilerFlags(record,type){const t=type||record?.__wikiType;const g=recordReleaseTargets(t,record);return !!(t==='reward'||g.chapter||g.episode||characterMovieId(record,t));}
    function renderManagerList(){
        const host=document.getElementById('wikiEditorList');if(!host)return;
        if(managerAchievementsMode){host.innerHTML='';return;}
        const q=(managerQuery||'').trim().toLocaleLowerCase('ru');
        const meta=document.getElementById('wikiEditorListMeta');
        if(managerDiagnosticsMode){renderDiagnosticsList(host);return;}
        if(managerSpoilerMode){
            const stateOf=(type,x)=>!hasSpoilerFlags(x,type)?2:isRecordSpoilerActive(x,type)?0:1;
            const items=types.flatMap(type=>allRecords(type).map(x=>({type,x})))
              .filter(({type,x})=>[getTitle(type,x),rawValue(x,'id'),collections[type].label,spoilerStatusForRecord(x,type)].join(' ').toLocaleLowerCase('ru').includes(q))
              .sort((a,b)=>stateOf(a.type,a.x)-stateOf(b.type,b.x)||String(getTitle(a.type,a.x)).localeCompare(String(getTitle(b.type,b.x)),'ru'));
            const hiddenCount=items.filter(({type,x})=>stateOf(type,x)===0).length;
            const releasedCount=items.filter(({type,x})=>stateOf(type,x)===1).length;
            const noThresholdCount=items.filter(({type,x})=>stateOf(type,x)===2).length;
            const toolbar=`<section class="wiki-spoiler-progress-panel">
                <div class="wiki-spoiler-progress-title"><strong>📖 Твой прогресс</strong><span>Достаточно достичь главы ИЛИ эпизода</span></div>
                <div class="wiki-spoiler-progress-fields">
                    <label>Текущая глава манги<input id="wikiSpoilerProgressChapter" type="number" min="0" step="1" inputmode="numeric" value="${spoilerProgress.chapter||''}" placeholder="Например, 1100"></label>
                    <label>Текущий эпизод аниме<input id="wikiSpoilerProgressEpisode" type="number" min="0" step="1" inputmode="numeric" value="${spoilerProgress.episode||''}" placeholder="Например, 1080"></label>
                    <button type="button" class="wiki-editor-btn primary" id="wikiSpoilerProgressSave">Сохранить прогресс</button>
                </div>
                <div class="wiki-spoiler-progress-note">Каждая статья скрыта, пока человек не дошёл до неё: глава ≥ порога главы ИЛИ эпизод ≥ порога эпизода. Порог — это глава/эпизод появления (у персонажа и плода), начало диапазона (у сюжетной арки в списке; сама статья арки открывается после её последней главы или серии) или поля «появление» (у наград и полезного). Персонажи фильмов открываются отметкой фильма. Статьи без порога видны всем — заполни порог, если статья может проспойлерить.</div>
                <label class="wiki-spoiler-audit-toggle"><input type="checkbox" id="wikiSpoilerAuditMode" ${spoilerAuditMode?'checked':''}><span><strong>Режим проверки:</strong> показывать все статьи на сайте</span></label>
                <button type="button" class="wiki-editor-btn primary" id="wikiSpoilerShowAllBtn" style="width:100%;margin-top:8px">${spoilerAuditMode?'✓ Все статьи отображаются':'👁️ Отобразить все статьи'}</button>
                <div class="wiki-spoiler-audit-note">${spoilerAuditMode?'Режим включён. Закрой редактор, чтобы проверить сайт целиком. Чтобы вернуть обычное отображение, снова открой редактор и выключи режим.':'Включи режим и закрой редактор, чтобы осмотреть сайт так, будто всё уже просмотрено.'}</div>
            </section>`;
            const summary=`<div class="wiki-editor-diagnostics-summary"><strong>Скрытие по прогрессу</strong><span>сейчас скрыто: ${hiddenCount} · открыто прогрессом: ${releasedCount} · без порога: ${noThresholdCount}</span><small>Сначала идут скрытые статьи, потом открытые, в конце — статьи без порога.</small></div>`;
            const rows=items.map(({type,x})=>{
                const target=recordReleaseTargets(type,x);const st=stateOf(type,x);const film=characterMovieId(x,type);
                const threshold=[target.chapter?`глава ${target.chapter}`:'',target.episode?`эпизод ${target.episode}`:'',film?'фильм':''].filter(Boolean).join(' · ')||'порог не задан';
                const label=spoilerAuditMode&&st===0?'ПОКАЗАНА В РЕЖИМЕ ПРОВЕРКИ':st===0?'СЕЙЧАС СКРЫТА':st===1?'ОТКРЫТА ПО ПРОГРЕССУ':'БЕЗ ПОРОГА · ВИДНА ВСЕМ';
                return `<div class="wiki-editor-spoiler-record ${st===0?'is-currently-hidden':'is-currently-released'}"><button type="button" class="wiki-editor-record" data-spoiler-open-type="${type}" data-spoiler-open-id="${escapeHTMLLocal(rawValue(x,'id'))}"><span>${st===0?'🔒':st===1?'👁️':'⚠️'} ${escapeHTMLLocal(getTitle(type,x))}<small>${escapeHTMLLocal(collections[type].label)} · ${escapeHTMLLocal(threshold)}<br><strong>${label}</strong></small></span><span>›</span></button></div>`;
            }).join('');
            const formHost=document.getElementById('wikiEditorForm');
            if(formHost)formHost.innerHTML=toolbar+summary;
            host.innerHTML=items.length?rows:'<div class="wiki-editor-empty">Ничего не найдено.</div>';
            if(meta)meta.textContent=`${hiddenCount} сейчас скрыто · ${noThresholdCount} без порога`;
            formHost?.querySelector('#wikiSpoilerProgressSave')?.addEventListener('click',()=>{
                const chapter=formHost.querySelector('#wikiSpoilerProgressChapter')?.value||'';
                const episode=formHost.querySelector('#wikiSpoilerProgressEpisode')?.value||'';
                if((chapter&&!/^\d+$/.test(chapter))||(episode&&!/^\d+$/.test(episode))){alert('Укажи главу и эпизод целыми неотрицательными числами.');return;}
                spoilerProgress=normalizeSpoilerProgress({chapter,episode});try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(_e){}
                try{window.__wikiSpoilerProgress={chapter:spoilerProgress.chapter,episode:spoilerProgress.episode};}catch(e){}
                try{localStorage.setItem(SPOILER_PROGRESS_KEY,JSON.stringify(spoilerProgress));hasLocalSpoilerProgress=true;}catch(e){}
                persist(false);refreshWiki();renderManagerTabs();renderManagerList();
            });
            const setSpoilerAuditMode=enabled=>{
                spoilerAuditMode=!!enabled;
                if(spoilerAuditMode&&vasSel)window.__wikiViewAs.set(null);
                fruitCurrentPage=1;
                try{window.__wikiSpoilerAuditMode=()=>spoilerAuditMode;window.__wikiAchievementPreviewMode=spoilerAuditMode;}catch(e){}
                try{document.dispatchEvent(new CustomEvent('wiki:spoiler-audit-mode-changed',{detail:{enabled:spoilerAuditMode}}));}catch(e){}
                refreshWiki();renderManagerTabs();renderManagerList();
            };
            formHost?.querySelector('#wikiSpoilerAuditMode')?.addEventListener('change',event=>setSpoilerAuditMode(event.target.checked));
            formHost?.querySelector('#wikiSpoilerShowAllBtn')?.addEventListener('click',()=>setSpoilerAuditMode(!spoilerAuditMode));
            host.querySelectorAll('[data-spoiler-open-id]').forEach(btn=>btn.addEventListener('click',()=>{activeType=btn.dataset.spoilerOpenType;editingId=btn.dataset.spoilerOpenId;managerAchievementsMode=false;managerSpoilerMode=false;managerDiagnosticsMode=false;renderManagerTabs();renderManagerList();renderEditorForm();}));
            host.querySelectorAll('[data-spoiler-clear-id]').forEach(btn=>btn.addEventListener('click',()=>{const type=btn.dataset.spoilerClearType,id=btn.dataset.spoilerClearId;const record=allRecords(type).find(x=>String(rawValue(x,'id'))===String(id));if(!record)return;record.__wikiSpoiler=false;record.__wikiFieldSpoilers=[];persist(false);refreshWiki();renderManagerTabs();renderManagerList();}));
            host.querySelectorAll('[data-spoiler-clear-field]').forEach(btn=>btn.addEventListener('click',()=>{const type=btn.dataset.spoilerClearFieldType,id=btn.dataset.spoilerClearFieldId,field=btn.dataset.spoilerClearField;const record=allRecords(type).find(x=>String(rawValue(x,'id'))===String(id));if(!record)return;record.__wikiFieldSpoilers=(record.__wikiFieldSpoilers||[]).filter(k=>k!==field);persist(false);refreshWiki();renderManagerTabs();renderManagerList();}));
            return;
        }
        const all=allRecords(activeType);
        let items=all.filter(x=>{
            const searchable=[getTitle(activeType,x),...Object.keys(schemas[activeType]).map(k=>fieldText(rawValue(x,k))),(x.__wikiFieldSpoilers||[]).map(k=>fieldLabels[k]||k).join(' '),x.__wikiDraft?'черновик':''].join(' ').toLocaleLowerCase('ru');
            return (!q||searchable.includes(q))&&recordMatchesManagerFilter(activeType,x,managerFilter);
        }).slice();
        const wkRelS=x=>{if(!q)return 0;const t=String(getTitle(activeType,x)||'').toLocaleLowerCase('ru'),id=String(rawValue(x,'id')||'').toLocaleLowerCase('ru');if(t===q)return 0;if(t.startsWith(q))return 1;if(t.split(/[\s.,()«»"'\-–—:]+/).some(w=>w.startsWith(q)))return 2;if(t.includes(q))return 3;if(id.includes(q))return 4;return 5;};
        items.sort((a,b)=>{
            if(q){const ra=wkRelS(a)-wkRelS(b);if(ra)return ra;}
            if(managerSort==='name')return String(getTitle(activeType,a)).localeCompare(String(getTitle(activeType,b)),'ru');
            if(managerSort==='id')return String(rawValue(a,'id')).localeCompare(String(rawValue(b,'id')),'ru');
            if(/^(chapter|episode)_(asc|desc)$/.test(managerSort)){
                // Номер главы/эпизода появления: у арок — первая глава/серия диапазона. Без номера — в конце списка.
                const kind=managerSort.split('_')[0],dir=managerSort.endsWith('desc')?-1:1;
                const keys={character:['chapter','episode'],fruit:['appearance','episode'],reward:['appearance_chapter','appearance_episode'],useful:['appearance_chapter','appearance_episode'],story:['chapters','episodes']}[activeType]||['chapter','episode'];
                const num=x=>{const m=String(rawValue(x,kind==='chapter'?keys[0]:keys[1])??'').match(/\d+/);return m?Number(m[0]):NaN;};
                const na=num(a),nb=num(b);
                if(isNaN(na)!==isNaN(nb))return isNaN(na)?1:-1;
                if(!isNaN(na)&&na!==nb)return (na-nb)*dir;
                return String(getTitle(activeType,a)).localeCompare(String(getTitle(activeType,b)),'ru');
            }
            if(managerSort==='issues')return dataIssuesForRecord(activeType,b,b).length-dataIssuesForRecord(activeType,a,a).length||String(getTitle(activeType,a)).localeCompare(String(getTitle(activeType,b)),'ru');
            const ad=a.__wikiDraft?1:0,bd=b.__wikiDraft?1:0;if(ad!==bd)return bd-ad;return String(b.__wikiCreatedAt||'').localeCompare(String(a.__wikiCreatedAt||''));
        });
        if(meta)meta.textContent=`Показано ${items.length} из ${all.length}`;
        if(!items.length){host.innerHTML='<div class="wiki-editor-empty">По выбранным условиям статей нет.</div>';return;}
        const WKPG=30,wkSig=activeType+'|'+managerQuery+'|'+managerFilter+'|'+managerSort,wkEd=String(editingId||'');
        if(window.__wkPgSig!==wkSig){window.__wkPgSig=wkSig;window.__wkPg=1;window.__wkPgEd='';}
        if(wkEd&&window.__wkPgEd!==wkEd){window.__wkPgEd=wkEd;const wi=items.findIndex(x=>String(rawValue(x,'id'))===wkEd);if(wi>=0)window.__wkPg=Math.floor(wi/WKPG)+1;}
        const wkPages=Math.max(1,Math.ceil(items.length/WKPG));window.__wkPg=Math.min(Math.max(1,window.__wkPg||1),wkPages);
        const wkAll=items;items=wkAll.slice((window.__wkPg-1)*WKPG,window.__wkPg*WKPG);
        if(meta)meta.textContent=`Показано ${items.length} из ${wkAll.length} (всего ${all.length})`+(wkPages>1?` · стр. ${window.__wkPg}/${wkPages}`:'');
        host.innerHTML=items.map(x=>{const count=dataIssuesForRecord(activeType,x,x).length;return `<button type="button" class="wiki-editor-record ${String(rawValue(x,'id'))===String(editingId)?'active':''}" data-id="${escapeHTMLLocal(rawValue(x,'id'))}"><span>${x.__wikiSpoiler?'🔒 ':''}${x.__wikiDraft?'📝 ':''}${count?'⚠️ ':''}${escapeHTMLLocal(getTitle(activeType,x))}<small>${escapeHTMLLocal(rawValue(x,'id'))}${x.__wikiSpoiler?' · СПОЙЛЕР':''}${x.__wikiDraft?' · ЧЕРНОВИК':''}${count?` · проблем: ${count}`:''}</small></span><span>›</span></button>`;}).join('');
        host.querySelectorAll('[data-id]').forEach(btn=>btn.addEventListener('click',()=>{if(String(editingId)!==String(btn.dataset.id)&&document.querySelector('#wikiEditorDirtyState.dirty')&&!confirm('Перейти к другой статье без сохранения текущих изменений?'))return;editingId=btn.dataset.id;renderManagerList();renderEditorForm();}));
        if(wkPages>1){const cur=window.__wkPg,set=new Set([1,wkPages,cur-1,cur,cur+1]);const nums=[...set].filter(n=>n>=1&&n<=wkPages).sort((a,b)=>a-b);let last=0,btns='';
          nums.forEach(n=>{if(last&&n-last>1)btns+='<span class="wk-pg-gap">…</span>';btns+=`<button type="button" class="wk-pg-b${n===cur?' on':''}" data-pg="${n}">${n}</button>`;last=n;});
          const pg=document.createElement('div');pg.className='wk-pg';pg.innerHTML=`<button type="button" class="wk-pg-b" data-pg="${cur-1}" ${cur<=1?'disabled':''} aria-label="Назад">‹</button>${btns}<button type="button" class="wk-pg-b" data-pg="${cur+1}" ${cur>=wkPages?'disabled':''} aria-label="Вперёд">›</button>`;
          pg.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b||b.disabled)return;window.__wkPg=+b.dataset.pg;renderManagerList();host.scrollTop=0;});host.appendChild(pg);}
    }
    function newRecord(type){
        activeType=type;editingId='';renderManagerTabs();
        const seedId = type==='reward' ? nextRewardId() : uniqueId(type,schemas[type].id);
        const obj=normalizeRecord(type,{...schemas[type],id:seedId,__wikiCreatedAt:new Date().toISOString(),__wikiDraft:true});
        editingId=obj.id;
        collections[type].array.push(obj);
        renderManagerList();renderEditorForm();
    }
    function uniqueId(type,seed){
        const prefix=seed.replace(/new$/,'');let n=1,id=seed;
        while(allRecords(type).some(x=>String(rawValue(x,'id'))===id)){id=prefix+n;n++;}
        return id;
    }
    function nextRewardId(){
        const nums=allRecords('reward').map(x=>{const m=String(rawValue(x,'id')||'').match(/^Reward_(\d+)$/i);return m?Number(m[1]):0;});
        let n=Math.max(0,...nums)+1;let id='Reward_'+String(n).padStart(3,'0');
        while(allRecords('reward').some(x=>String(rawValue(x,'id'))===id)){n++;id='Reward_'+String(n).padStart(3,'0');}
        return id;
    }
    function parseEditorIntervals(value){
        const text=String(value??'').split('(')[0].trim();
        if(!text)return [];
        const chunks=text.match(/\d+\s*(?:[-–—]\s*\d+)?/g)||[];
        return chunks.map(chunk=>{const nums=chunk.match(/\d+/g)||[];const start=Number(nums[0]);const end=nums.length>1?Number(nums[1]):start;return {start:Math.min(start,end),end:Math.max(start,end)};}).filter(x=>x.start>0&&x.end>0);
    }
    function appearanceFieldsForType(type){
        if(type==='character')return {chapter:'chapter',episode:'episode'};
        if(type==='fruit')return {chapter:'appearance',episode:'episode'};
        if(type==='reward'||type==='useful')return {chapter:'appearance_chapter',episode:'appearance_episode'};
        if(type==='card')return {chapter:'chapter',episode:'episode'};
        return {chapter:'',episode:''};
    }
    function storyAtNumber(track,rawNumber,cardOnly=false){
        const number=Number(String(rawNumber??'').match(/\d+/)?.[0]||0);
        if(!Number.isFinite(number)||number<=0)return null;
        const key=track==='manga'?'chapters':'episodes';
        const candidates=allRecords('story').filter(record=>{if(!cardOnly)return true;const saga=String(rawValue(record,'saga')||'').trim(),movie=rawValue(record,'movie');return ![true,1,'true','1'].includes(movie)&&saga!=='Обложки'&&saga!=='Полнометражные фильмы';}).map(record=>{
            const intervals=parseEditorIntervals(rawValue(record,key));
            const matching=intervals.filter(r=>number>=r.start&&number<=r.end);
            if(!matching.length)return null;
            return {record,interval:matching.sort((a,b)=>(a.end-a.start)-(b.end-b.start)||b.start-a.start)[0],cover:String(rawValue(record,'saga')||'').trim()==='Обложки'};
        }).filter(Boolean);
        candidates.sort((a,b)=>{
            if(track==='manga'&&a.cover!==b.cover)return a.cover?1:-1;
            const spanA=a.interval.end-a.interval.start,spanB=b.interval.end-b.interval.start;
            return spanA-spanB||b.interval.start-a.interval.start;
        });
        return candidates[0]?.record||null;
    }
    function deriveAppearanceContext(type,values){
        const fields=appearanceFieldsForType(type);
        const cleanAppearanceValue=value=>{const text=String(value??'').trim();return /^(?:нет|[-—–]|не указано|n\/a|null)$/i.test(text)?'':text;};
        const chapter=cleanAppearanceValue(values?.[fields.chapter]);
        const episode=cleanAppearanceValue(values?.[fields.episode]);
        const manga=storyAtNumber('manga',chapter,type==='card');
        const anime=storyAtNumber('anime',episode,type==='card');
        const mArc=String(manga?rawValue(manga,'name')||'':''),mSaga=String(manga?rawValue(manga,'saga')||'':'');
        const aArc=String(anime?rawValue(anime,'name')||'':''),aSaga=String(anime?rawValue(anime,'saga')||'':'');
        const anyInput=!!(chapter||episode);
        return {arc:manga?mArc:(anyInput?aArc:String(values?.arc??'')),saga:manga?mSaga:(anyInput?aSaga:String(values?.saga??'')),arc_anime:anime?aArc:(anyInput?'':String(values?.arc_anime??'')),saga_anime:anime?aSaga:(anyInput?'':String(values?.saga_anime??'')),hasManga:!!manga,hasAnime:!!anime,hasInput:anyInput};
    }
    function recordValuesForContext(type,obj){
        const values={};Object.keys(schemas[type]||{}).forEach(k=>values[k]=rawValue(obj,k));
        return values;
    }
    function setContextValuesOnSave(type,values){
        if(type==='card'){const context=deriveAppearanceContext(type,values);if((context.hasManga||context.hasAnime)&&context.arc)values.arc=context.arc;return values;}
        if(!['character','reward','fruit','useful'].includes(type))return values;
        const context=deriveAppearanceContext(type,values);
        values.arc=context.arc||'';values.saga=context.saga||'';
        values.arc_anime=context.arc_anime||'';values.saga_anime=context.saga_anime||'';
        return values;
    }
    function contextInputKeys(type){
        const f=appearanceFieldsForType(type);return [f.chapter,f.episode].filter(Boolean);
    }
    function optionValues(type,key){
        const source=(key==='saga'||key==='arc')?['character','story','reward']: [type];
        const vals=source.flatMap(t=>allRecords(t).map(x=>String(rawValue(x,key)||'').trim())).filter(Boolean);
        return [...new Set(vals)].sort((a,b)=>a.localeCompare(b,'ru'));
    }
    function linkedOptions(kind){
        if(!['character','fruit','story','reward','useful'].includes(kind)) return [];
        return allRecords(kind).map(x=>{
            const hidden=!isPublicLinkedRecordVisible(x,kind);
            const label=(hidden?'🔒 [СПОЙЛЕР] ':'')+String(rawValue(x,'name')||rawValue(x,'id'))+' · '+rawValue(x,'id');
            return {value:String(rawValue(x,'id')),label};
        }).sort((a,b)=>a.label.localeCompare(b.label,'ru'));
    }
    function selectHTML(field,value,options,placeholder='— не выбрано —',multiple=false){
        const vals=Array.isArray(value)?value.map(String):[String(value??'')];
        return `<select id="wikiField_${field}" data-field="${field}" ${multiple?'multiple':''}>${multiple?'':`<option value="">${escapeHTMLLocal(placeholder)}</option>`}${options.map(o=>`<option value="${escapeHTMLLocal(o.value)}" ${vals.includes(String(o.value))?'selected':''}>${escapeHTMLLocal(o.label)}</option>`).join('')}</select>`;
    }
    function searchableSelectHTML(field,value,options,placeholder='Начни вводить название или ID…'){
        const current=String(value??'');
        const selected=options.find(o=>String(o.value)===current);
        const display=selected?String(selected.label):current;
        const searchable=options.map(o=>({value:String(o.value),label:String(o.label)}));
        return `<div class="wiki-search-select" data-search-select="${field}"><input type="text" class="wiki-search-select-input" data-search-select-input placeholder="${escapeHTMLLocal(placeholder)}" value="${escapeHTMLLocal(display)}" autocomplete="off" role="combobox" aria-expanded="false"><input type="hidden" id="wikiField_${field}" data-field="${field}" value="${escapeHTMLLocal(current)}"><div class="wiki-search-select-results" data-search-select-results hidden>${searchable.map(o=>`<button type="button" class="wiki-search-select-option" data-option-value="${escapeHTMLLocal(o.value)}" data-option-search="${escapeHTMLLocal((o.label+' '+o.value).toLocaleLowerCase('ru'))}"><span>${escapeHTMLLocal(o.label)}</span><small>${escapeHTMLLocal(o.value)}</small></button>`).join('')}<div class="wiki-search-select-empty" hidden>Ничего не найдено.</div></div></div>`;
    }
    function parseRewardAmount(value){
        if(typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value));
        let text = String(value ?? '').trim().toLowerCase().replace(/\u00a0/g, ' ').replace(/,/g, '.');
        if(!text) return 0;
        let multiplier = 1;
        const unit = text.match(/\s*(млрд|миллиард(?:а|ов)?|billion|bn|млн|миллион(?:а|ов)?|million|mln|мл|тыс\.?|тысяч(?:а|и)?|thousand|k)\s*$/i);
        if(unit){
            const u = unit[1].toLowerCase();
            if(/млрд|миллиард|billion|bn/.test(u)) multiplier = 1000000000;
            else if(/млн|миллион|million|mln|мл/.test(u)) multiplier = 1000000;
            else multiplier = 1000;
            text = text.slice(0, unit.index).trim();
        }
        // Убираем пробелы и разделители разрядов: 60 000 000, 60.000.000.
        if(multiplier === 1 && /^\d{1,3}(?:[ .]\d{3})+$/.test(text)) text = text.replace(/[ .]/g, '');
        else text = text.replace(/\s+/g, '');
        const number = Number(text);
        return Number.isFinite(number) && number >= 0 ? Math.round(number * multiplier) : 0;
    }
    function renderEditorForm(){
        const host=document.getElementById('wikiEditorForm');if(!host)return;
        syncPhotoArcs1243();
        const obj=allRecords(activeType).find(x=>String(rawValue(x,'id'))===String(editingId));
        if(!obj){host.innerHTML='<div class="wiki-editor-empty">Выбери статью или создай новую.</div>';return;}
        const legacyCharacterFruitFields = ['fruit', 'fruit_link', 'fruit2', 'fruit2_link'];
        const keys=['id',...Object.keys(schemas[activeType]).filter(k=>k!=='id' && !(activeType==='character' && (legacyCharacterFruitFields.includes(k)||k==='description')))];
        const secondFruitPresent = activeType==='character' && ['fruit2_article_id'].some(k=>String(rawValue(obj,k)||'').trim());
        const secondShipPresent = activeType==='character' && ['ship2','ship2_link','ship2_description'].some(k=>String(rawValue(obj,k)||'').trim());
        const fields=keys.map(k=>{
            const cropKeys = activeType==='character' ? {y:'person_image_position',x:'person_image_position_x',zoom:'person_image_zoom',url:'person_link'} : (['fruit','useful','story','card'].includes(activeType) ? {y:'image_position',x:'image_position_x',zoom:'image_zoom',url:'image'} : null);
            if(cropKeys && [cropKeys.x,cropKeys.zoom].includes(k)) return '';
            if(activeType==='character' && ['person2_image_position_x','person2_image_zoom'].includes(k)) return '';
            const val=k==='reveal_rules'&&!rawValue(obj,k)?(WK_REVEAL1555[String(rawValue(obj,'id'))]?JSON.stringify(WK_REVEAL1555[String(rawValue(obj,'id'))],null,2):''):rawValue(obj,k);const text=fieldText(val);const isLong=k==='reveal_rules'||k==='description2'||k==='description'||/^at_/.test(k)||k==='timeskip_description'||k==='ts_ship_description'||k==='ts_flag_description'||k==='crew';
            const hidden=Array.isArray(obj.__wikiFieldSpoilers)&&obj.__wikiFieldSpoilers.includes(k);
            const inputType=['ka','rank','rank_total'].includes(k)?'number':'text';
            const label=(activeType==='story'&&k==='saga')?'Сага':(activeType==='card'&&k==='arc')?'Арка':(fieldLabels[k]||(/^at_/.test(k)?window.__wkArcLabel(k):k)); let control=''; let hint=k==='reveal_rules'?'fields: имя поля → {ch,ep,before}; links: ID → {ch,ep}; owners: [{ch,ep,v}]; status: [{ch,ep,hide:[…]}]. holdFields: [имена полей] — скрывать до подтверждения. Ноль означает отсутствие порога по этой ветке.':/^at_/.test(k)?'Если персонаж не делал ничего важного в этой арке — оставь пустым, раздела на странице не будет. Текст виден после прохождения арки.':(activeType==='card'&&k==='image'?'Без изображения карточка не попадёт в колоду. Подгони кадрирование ниже.':'');
            const ctxFields=['arc','saga','arc_anime','saga_anime'];
            const ctxTypes=['character','reward','fruit','useful'];
            const contextPreview=ctxTypes.includes(activeType)?deriveAppearanceContext(activeType,recordValuesForContext(activeType,obj)):null;
            const displayVal=contextPreview&&ctxFields.includes(k)?(contextPreview[k]||''):val;
            if(k==='ongoing' && activeType==='story'){
                control=`<label class="wiki-story-ongoing-toggle"><input id="wikiField_ongoing" data-field="ongoing" type="checkbox" ${val===true||val===1||val==='true'?'checked':''}><span>Арка всё ещё выходит</span></label>`;
                hint='Включи для арки, которая ещё выходит. В полях «Главы» и «Эпизоды» укажи уже вышедшие номера или диапазоны, например 1170-1178 или 1170-1174,1176-1178. Счётчик покажет именно указанные главы и эпизоды, а статус продолжения останется отдельным.';
            } else if(['character','fruit','reward'].includes(activeType) && k==='filler'){
                const checked=val===true||val===1||val==='true';
                control=`<label class="wiki-story-ongoing-toggle"><input id="wikiField_filler" data-field="filler" type="checkbox" ${checked?'checked':''}><span>Филлер — аниме-оригинал / неканонический материал</span></label>`;
                hint='Отметь для персонажа, плода или награды, которые существуют только в аниме-филлере или неканоническом фильме. Обычные персонажи канона, появившиеся в филлерном эпизоде, не помечаются.';
            } else if(activeType==='story' && (k==='filler'||k==='movie')){
                const nameForFlag=String(rawValue(obj,'name')||'');
                const hasExplicitFlag=Object.prototype.hasOwnProperty.call(obj,k); const checked=hasExplicitFlag?(val===true||val===1||val==='true'):(k==='filler'&&/\(филлер\)/i.test(nameForFlag))||(k==='movie'&&String(rawValue(obj,'saga')||'').trim()==='Полнометражные фильмы');
                const labelText=k==='filler'?'Филлер — отдельная аниме-арка, которой нет в манге':'Это полнометражный фильм';
                control=`<label class="wiki-story-ongoing-toggle"><input id="wikiField_${k}" data-field="${k}" type="checkbox" ${checked?'checked':''}><span>${labelText}</span></label>`;
                hint=k==='filler'?'Филлерные арки не учитываются в прогрессе манги. Если название содержит «(филлер)», отметка распознаётся автоматически; в аниме арка учитывается по диапазону эпизодов.':'Фильм учитывается отдельно во вкладке «Фильмы» и не входит в подсчёт глав манги или эпизодов сериала. Для саги «Полнометражные фильмы» эта отметка включается автоматически.';
            } else if(k==='id') control=`<input id="wikiField_id" data-field="id" type="text" value="${escapeHTMLLocal(text)}" autocomplete="off">`;
            else if(activeType==='card'&&k==='collection'){
                const manga=String(val||'')==='manga_cover';
                control='<select id="wikiField_collection" data-field="collection"><option value=""'+(!manga?' selected':'')+'>Свои карты</option><option value="manga_cover"'+(manga?' selected':'')+'>Обложки манги</option></select>';
                hint='Коллекция определяет раздел в Колоде и Альбоме. Смена коллекции не меняет ID, редкость или уже полученные экземпляры.';
            } else if(activeType==='card'&&k==='arc'){
                const arcNames=[];(Array.isArray(storyArcs)?storyArcs:[]).forEach(a=>{const n=String(rawValue(a,'name')||'').trim(),sg=String(rawValue(a,'saga')||'').trim(),mv=rawValue(a,'movie');if(!n||mv===true||mv==='true'||sg==='Обложки'||sg==='Полнометражные фильмы')return;if(!arcNames.includes(n))arcNames.push(n);});
                const curArc=String(val||'').trim();if(curArc&&!arcNames.includes(curArc))arcNames.push(curArc);
                control=selectHTML(k,curArc,arcNames.map(n=>({value:n,label:n})),'— выбери арку —');
                hint='Арка определяется по главе или серии из вкладки «Сюжет». Если они относятся к разным аркам, приоритет у главы. Если совпадений нет — можно выбрать вручную.';
            } else if(activeType==='card'&&k==='rarity'){
                const curR=['common','rare','epic','legendary'].includes(String(val))?String(val):'common';
                control='<select id="wikiField_rarity" data-field="rarity">'+[['common','Обычная'],['rare','Редкая'],['epic','Эпик'],['legendary','Легенда']].map(o=>'<option value="'+o[0]+'"'+(o[0]===curR?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
                hint='Эпик и Легенда могут выпадать ещё и особыми версиями: голографической, пламенной и негативной.';
            } else if(activeType==='card'&&k==='article_id'){
                control=searchableSelectHTML(k,val,[].concat(linkedOptions('character'),linkedOptions('fruit'),linkedOptions('useful')),'Поиск статьи по имени или ID…');
                hint='Необязательно. Если имя карточки совпадает с названием статьи, связь найдётся сама. Без статьи на рубашке не будет кнопки «Открыть статью».';
            } else if(activeType==='character' && k==='person2_image_position'){
                const num=(key,def,min,max)=>{const r=rawValue(obj,key);const n=Number(r);return r===null||r===undefined||r===''||!Number.isFinite(n)?def:Math.max(min,Math.min(max,n));};
                const py=num('person2_image_position',50,0,100),px=num('person2_image_position_x',50,0,100),pz=num('person2_image_zoom',100,100,250);
                control=`<div class="wiki-character-crop-editor wk-alt-crop" data-alt-crop><div class="wiki-character-crop-control"><div class="wiki-character-crop-value-row"><span>Вертикальное смещение</span><output data-alt-out="y">${py}%</output></div><input id="wikiField_person2_image_position" data-field="person2_image_position" type="range" min="0" max="100" step="1" value="${py}" aria-label="Вертикальное положение второго фото"><small>0% — верх · 50% — центр · 100% — низ.</small><div class="wiki-character-crop-value-row"><span>Горизонтальное смещение</span><output data-alt-out="x">${px}%</output></div><input id="wikiField_person2_image_position_x" data-field="person2_image_position_x" type="range" min="0" max="100" step="1" value="${px}" aria-label="Горизонтальное положение второго фото"><small>0% — левый край · 50% — центр · 100% — правый край.</small><div class="wiki-character-crop-value-row"><span>Приближение фото</span><output data-alt-out="zoom">${pz}%</output></div><input id="wikiField_person2_image_zoom" data-field="person2_image_zoom" type="range" min="100" max="250" step="5" value="${pz}" aria-label="Приближение второго фото"><small>100% — исходный масштаб · максимум 250%.</small></div><div class="wiki-character-crop-preview" data-alt-crop-preview><img data-alt-crop-img alt="Предпросмотр второго фото" loading="lazy"><div class="wiki-character-crop-preview-empty" data-alt-crop-empty>Укажи ссылку на второе фото выше</div></div></div>`;
                hint='Перетащи фото мышкой или пальцем, чтобы подвинуть; колесо мыши — приблизить. Так второе фото будет выглядеть в карточке.';
            }
            else if(cropKeys && k===cropKeys.y){
                const n=Number(val); const position=val===null||val===undefined||val===''||!Number.isFinite(n)?50:Math.max(0,Math.min(100,n));
                const rawX=rawValue(obj,cropKeys.x); const nX=Number(rawX); const positionX=rawX===null||rawX===undefined||rawX===''||!Number.isFinite(nX)?50:Math.max(0,Math.min(100,nX));
                const rawZoom=rawValue(obj,cropKeys.zoom); const zoomRaw=Number(rawZoom); const zoom=rawZoom===null||rawZoom===undefined||rawZoom===''||!Number.isFinite(zoomRaw)?100:Math.max(100,Math.min(250,zoomRaw));
                control=`<div class="wiki-character-crop-editor" data-crop-type="${activeType}"><div class="wiki-character-crop-control"><div class="wiki-character-crop-value-row"><span>Вертикальное смещение</span><output data-crop-y-value>${position}%</output></div><input id="wikiField_${cropKeys.y}" data-field="${cropKeys.y}" type="range" min="0" max="100" step="1" value="${position}" aria-label="Вертикальное положение изображения"><small>0% — верх изображения · 50% — центр · 100% — низ.</small><div class="wiki-character-crop-value-row"><span>Горизонтальное смещение</span><output data-crop-x-value>${positionX}%</output></div><input id="wikiField_${cropKeys.x}" data-field="${cropKeys.x}" type="range" min="0" max="100" step="1" value="${positionX}" aria-label="Горизонтальное положение изображения"><small>0% — левый край · 50% — центр · 100% — правый край.</small><div class="wiki-character-crop-value-row"><span>Приближение фото</span><output data-crop-zoom-value>${zoom}%</output></div><input id="wikiField_${cropKeys.zoom}" data-field="${cropKeys.zoom}" type="range" min="100" max="250" step="${activeType==='card'?1:5}" value="${zoom}" aria-label="Приближение фотографии"><small>${activeType==='card'?'Шкала 100–250 соответствует масштабу 100–160% в Колоде.':'100% — исходный масштаб · 200% — вдвое ближе · максимум 250%.'}</small></div><div class="wiki-character-crop-preview" data-character-crop-preview><img data-character-crop-preview-img alt="Предпросмотр кадрирования изображения" loading="lazy"><div class="wiki-character-crop-preview-empty" data-character-crop-preview-empty>Укажи ссылку на изображение выше</div></div></div>`;
                hint='Кадр и масштаб сохраняются для карточек этой статьи.';
            } else if(ctxTypes.includes(activeType)&&ctxFields.includes(k)){
                const display=fieldText(displayVal);
                const labels={arc:'Арка (манга)',saga:'Сага (манга)',arc_anime:'Арка (аниме)',saga_anime:'Сага (аниме)'};
                control=`<input id="wikiField_${k}" data-field="${k}" type="text" value="${escapeHTMLLocal(display)}" readonly aria-readonly="true" title="Определяется автоматически по главе и эпизоду появления">`;
                hint='Определяется автоматически по таблице арок во вкладке «Сюжет».';
                        } else if((k==='saga'||k==='arc') && ['character','story','reward','fruit','useful'].includes(activeType)){
                if(['character','reward','fruit','useful'].includes(activeType)){
                    const mapped=deriveAppearanceContext(activeType,recordValuesForContext(activeType,obj));
                    const current=(mapped.hasInput ? mapped[k] : val)||'';
                    control=`<input id="wikiField_${k}" data-field="${k}" type="text" value="${escapeHTMLLocal(current)}" readonly aria-readonly="true" title="Определяется автоматически по главе появления">`;
                    hint='Определяется автоматически по главе манги; если глава не указана — по эпизоду аниме.';
                } else {
                    const vals=optionValues(activeType,k); const current=String(val||''); if(current&&!vals.includes(current))vals.push(current); vals.sort((a,b)=>a.localeCompare(b,'ru'));
                    control=selectHTML(k,current,vals.map(v=>({value:v,label:v})),'— выбери —');
                    if(activeType==='story' && k==='saga') control=`<div class="wiki-editor-inline-control">${control}<button type="button" class="wiki-editor-btn" data-create-saga title="Создать новую сагу">＋ Сага</button></div>`;
                }
            } else if(k==='type' && activeType==='fruit'){
                const vals=optionValues('fruit','type'); if(val&&!vals.includes(String(val)))vals.push(String(val));
                control=selectHTML(k,val,vals.map(v=>({value:v,label:v})),'— выбери тип —');
            } else if(k==='owner' && activeType==='fruit'){
                control=searchableSelectHTML(k,val,linkedOptions('character'),'Поиск владельца по имени или ID…').replace('class="wiki-search-select"','class="wiki-search-select wiki-owner-select"'); hint='Можно заранее выбрать и спойлерного персонажа (он отмечен 🔒). Пока читатель не дошёл до его главы или эпизода, владелец в статье скрыт, потом имя появится само.';
            } else if(k==='arc_photos' && activeType==='character'){
                control=`<input type="hidden" data-field="arc_photos" value="${escapeHTMLLocal(photoText1243(rawValue(obj,'arc_photos')))}">`;
                hint='';
            } else if(k==='gallery' && (activeType==='character'||activeType==='useful')){
                control=`<input type="hidden" data-field="gallery" value="${escapeHTMLLocal(fieldText(rawValue(obj,'gallery')))}">`;
                hint='';
            } else if(['future_status','future_nickname','future_name'].includes(k) && activeType==='character'){
                control=`<input type="hidden" data-field="${k}" value="${escapeHTMLLocal(fieldText(rawValue(obj,k)))}">`;
                hint='';
            } else if(k==='title_fx'){
                const list=window.__wikiTextFxList||[];const def=window.__wikiTextFxDefault?window.__wikiTextFxDefault(activeType,obj):'';
                const nameOf=v=>(list.find(f=>f.v===v)||{}).n||v;
                control=selectHTML(k,String(val||''),list.map(f=>({value:f.v,label:f.n})),'Авто'+(def?' — '+nameOf(def):' — обычный шрифт'))+`<input type="hidden" data-field="title_style" value="${escapeHTMLLocal(fieldText(rawValue(obj,'title_style')))}">`;
                hint='Заголовок статьи и имя на карточке. Ниже — свой цвет, капс, жирность, наклон, интервал и скорость перелива. «Авто»: Мугивары — переливающийся, короли — золото, Шичибукаи — королевская воля, революционеры — пламя, мировая знать — хром, топ-3 наград — золото/хром/бронза, идущие арки — неон. Отключить у себя можно в Каюте.';
            } else if(k==='card_shine'){
                const list=window.__wikiCardAmbList||[];const def=window.__wikiCardAmbDefault?window.__wikiCardAmbDefault(activeType):'';
                const nameOf=v=>(list.find(f=>f.v===v)||{}).n||v;
                let cur=(val===true||val==='true'||val===1)?'shine':(typeof val==='string'?val:'');
                const legacy=String(rawValue(obj,'card_fx')||'');if((!cur||cur==='none')&&list.some(f=>f.v===legacy&&f.v!=='none'))cur=legacy;
                const hid=window.__wikiCardAmbHidden||[];control=selectHTML(k,cur,list.filter(f=>!hid.includes(f.v)||f.v===cur).map(f=>({value:f.v,label:f.n+(hid.includes(f.v)?' (старый — теперь в частицах)':'')})),'Авто'+(def?' — '+nameOf(def)+' (плакат награды)':' — нет'));
                hint='Идёт сам, без наведения, поэтому виден и на телефоне. Сочетается с эффектом при наклоне. Сюда входят призмы, ROOM, Понеглиф, лёд, королевская воля и старый плакат.';
            } else if(k==='card_fx'){
                const moved=window.__wikiCardFxMoved||[];const list=(window.__wikiCardFxList||[]).concat(moved.filter(f=>f.v===String(val||'')&&String(rawValue(obj,'card_shine')||'').trim()&&String(rawValue(obj,'card_shine'))!=='none').map(f=>({v:f.v,n:f.n+' (старый вариант)'})));const def=window.__wikiCardFxDefault?window.__wikiCardFxDefault(activeType,obj):'';
                const nameOf=v=>(list.find(f=>f.v===v)||{}).n||v;
                control=selectHTML(k,(moved.some(f=>f.v===String(val||''))&&!list.some(f=>f.v===String(val||'')))?'none':val,list.map(f=>({value:f.v,label:f.n})),'Авто'+(def?' — '+nameOf(def)+(window.__wikiCardFxDefaultWhy?' ('+window.__wikiCardFxDefaultWhy(activeType,obj)+')':''):' — без эффекта'));
                control+=`<input type="hidden" data-field="card_style" value="${escapeHTMLLocal(fieldText(rawValue(obj,'card_style')))}">`;
                hint='Проявляется при наведении мышью или наклоне пальцем. Работает в каталоге, в Каюте и на главном фото статьи. «Авто»: у Мугивар — голограмма.';
            } else if(k==='movie_id'){
                const films=allRecords('story').filter(a=>{const m=rawValue(a,'movie');return m===true||m==='true'||String(rawValue(a,'saga')||'').trim()==='Полнометражные фильмы';});
                const current=String(val||(activeType==='character'?FILM_ID_BY_CHARACTER_ID[String(rawValue(obj,'id')||'')]:'')||'');
                control=selectHTML(k,current,films.filter(f=>!(activeType==='story'&&String(rawValue(f,'id'))===String(rawValue(obj,'id')||''))).map(f=>({value:String(rawValue(f,'id')),label:String(rawValue(f,'name')||rawValue(f,'id'))})),activeType==='character'?'— нет, персонаж из сериала —':'— нет, из основного сюжета —');
                hint=activeType==='character'?'Выбери фильм, если персонаж есть только в нём. Тогда глава, эпизод, связи и арки не нужны: статья откроется, когда человек отметит фильм просмотренным.':'Выбери фильм, если эта статья относится только к нему. Пока фильм не отмечен просмотренным, статья скрыта.';
            } else if(k==='character_id' && activeType==='reward'){
                control=searchableSelectHTML(k,val,linkedOptions('character'),'Поиск персонажа по имени или ID…'); hint='Начни вводить имя или ID. В данных сохраняется ID персонажа.';
            } else if(['ship_article_id','ship2_article_id','team_article_id'].includes(k) && activeType==='character' || (k==='team' && activeType==='useful')){
                const wantTypes=k==='team'||k==='team_article_id'?['Команды','Организации']:['Корабли'];
                const opts=linkedOptions('useful').filter(o=>{const r=allRecords('useful').find(x=>String(rawValue(x,'id'))===o.value);return r&&String(rawValue(r,'type')||'').split(',').map(x=>x.trim()).some(t=>wantTypes.includes(t));});
                control=searchableSelectHTML(k,val,opts,k==='ship_article_id'||k==='ship2_article_id'?'Поиск корабля по названию или ID…':'Поиск команды по названию или ID…');
                hint=k==='team_article_id'?'Блок «Команда» в статье возьмёт флаг, название и описание из выбранной статьи. Пусто — блока не будет.':k==='team'?'Команда, которой принадлежит корабль.':'Блок «Корабль» в статье возьмёт фото, название и описание из выбранной статьи.';
            } else if((k==='fruit_article_id'||k==='fruit2_article_id'||k==='ts_fruit_article_id') && (activeType==='character'||(activeType==='useful'&&k==='fruit_article_id'))){
                control=searchableSelectHTML(k,val,linkedOptions('fruit'),'Поиск плода по названию или ID…'); hint='Ищи по названию или ID. Спойлерные плоды отмечены 🔒 и тоже доступны для привязки; их информация скрывается в публичной статье.';
            } else if(k==='connect' || k==='map_hide' || (k==='characters' && activeType==='story')){
                const vals=Array.isArray(val)?val.map(String):String(val||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
                const categoryLabels={character:'Персонажи',story:'Сюжетные арки',reward:'Награды',fruit:'Плоды',useful:'Полезные статьи'};
                const pickerTypes=k==='characters'?['character']:types.filter(t=>t!=='card');
                // Не создаём тысячи checkbox-строк сразу. При раскрытии категории
                // отображается первая порция, остальные добавляются по запросу.
                const groups=pickerTypes.map(t=>{
                    const records=allRecords(t);
                    if(!records.length)return '';
                    const checkedCount=records.filter(x=>vals.includes(String(rawValue(x,'id')))).length;
                    return `<details class="wiki-link-category" data-link-type="${t}" data-rendered="0"><summary>${collections[t].icon} ${categoryLabels[t]||collections[t].plural} <span>${checkedCount?`${checkedCount} выбрано`:''}</span></summary><div class="wiki-link-category-items"></div></details>`;
                }).join('');
                control=`<div class="wiki-linked-picker"><input type="text" class="wiki-linked-search" placeholder="Поиск по названию или ID…" data-linked-search><div class="wiki-linked-selected" data-linked-selected aria-live="polite"></div><div class="wiki-linked-groups">${groups}</div><small class="wiki-editor-linked-count" data-linked-count>Выбрано: ${vals.length}</small><input type="hidden" id="wikiField_${k}" data-field="${k}" value="${escapeHTMLLocal(vals.join(','))}"></div>`;
                hint=k==='characters'?'Отметь флажками персонажей, участвующих в арке. Сохраняются их ID.':'Раскрой нужную категорию и отметь флажками статьи, которые нужно связать. Можно выбирать из нескольких категорий; сохраняются ID.';
                if(k==='map_hide')hint='Эти статьи не появятся на карте связей этой статьи, даже если связь возникает сама (общие арки, плод, команда, награда). Обычную связь убирай в поле выше.';
            } else if(isLong){control=`<textarea id="wikiField_${k}" data-field="${k}" rows="1">${escapeHTMLLocal(text)}</textarea>`;}
            else {control=`<input id="wikiField_${k}" data-field="${k}" type="${inputType}" value="${escapeHTMLLocal(text)}" ${k==='ka'&&activeType==='reward'?'readonly title="Рассчитывается автоматически: награда / 20 000 000"':''}>`;}
            const rangeCountNote=(activeType==='story'&&k==='chapters')?`<small class="wiki-editor-hint wiki-story-range-count" data-story-range-count="chapters"></small>`:(activeType==='story'&&k==='episodes')?`<small class="wiki-editor-hint wiki-story-range-count" data-story-range-count="episodes"></small>`:'';
            const autoNote=(activeType==='reward'&&k==='ka')?'<small class="wiki-editor-hint">Автоматически: награда ÷ 20 000 000</small>':(activeType==='reward'&&k==='rank')?'<small class="wiki-editor-hint">Позиция этой награды в рейтинге, например 14.</small>':(activeType==='reward'&&k==='rank_total')?'<small class="wiki-editor-hint">Общее количество позиций в соответствующем топе, например 120. Укажи вместе с местом.</small>':'';
            let legacyFruitPanel='';
            const imageFields=['person_link','poster_link','person2_link','ts_ship_link','ts_flag_link','fruit_link','fruit2_link','ship_link','ship2_link','flag_link','image','reward_image'];
            const imagePreviewToggle=imageFields.includes(k)?`<button type="button" class="wiki-image-preview-toggle" data-image-preview="${k}" aria-label="Предпросмотр изображения" title="Предпросмотр изображения" aria-expanded="false">🖼</button>`:'';
            const imagePreview=imageFields.includes(k)?`<div class="wiki-image-preview-box" data-image-preview-box="${k}" hidden><img alt="Предпросмотр изображения" loading="lazy"><div class="wiki-image-preview-error" hidden>Не удалось загрузить изображение. Проверь ссылку.</div></div>`:'';
            const optionalGroup = activeType==='character' && k==='fruit2_article_id' ? 'fruit2' : (activeType==='character' && ['ship2','ship2_link','ship2_description'].includes(k) ? 'ship2' : '');
            const optionalHidden = (optionalGroup==='fruit2'&&!secondFruitPresent)||(optionalGroup==='ship2'&&!secondShipPresent);
            const optionalAttrs = optionalGroup ? ` data-editor-optional="${optionalGroup}"${optionalHidden?' hidden':''}` : '';
            const spoilerToggle = '';
            return `<div class="wiki-editor-field ${isLong?'full':''}${optionalGroup?' wiki-editor-optional-field':''}" data-editor-field="${k}"${optionalAttrs}><div class="wiki-editor-field-topline"><label for="wikiField_${k}">${escapeHTMLLocal(label)}${k==='id'?' (можно изменить)':''}</label><span class="wiki-editor-field-actions">${spoilerToggle}${imagePreviewToggle}</span></div>${control}${imagePreview}${hint?`<small class="wiki-editor-hint">${escapeHTMLLocal(hint)}</small>`:''}${rangeCountNote}${legacyFruitPanel}${autoNote}</div>`;
        }).join('');
        const sectionLayouts = {
            character: [
                {title:'Основная информация',icon:'🧭',desc:'Идентификатор, имя и главное изображение.',keys:['reveal_rules','id','name','nickname','future_nickname','future_name','movie_id','person_link','person_image_position','poster_link']},
                {title:'Фото по аркам',icon:'🖼️',desc:'Основного фото у персонажа больше нет: любое фото относится к арке. Фото первого появления — верхняя строка списка (арка, где персонаж впервые появился). Каждое фото — отдельная карточка в колоде, редкость можно выставить тут же. В одной арке можно несколько фото. Можно указать главу и/или серию, с которой фото появится и станет основным. На карточке и в наградах показывается самое свежее из открытых.',keys:['arc_photos']},
                {title:'Начало таймскипа',icon:'⏳',group:'ts',keys:['person2_from_chapter','person2_from_episode']},
                {title:'Новый облик',icon:'🖼️',group:'ts',keys:['person2_link','person2_image_position','person2_image_position_x','person2_image_zoom']},
                {title:'Новое прозвище и статусы',icon:'📝',group:'ts',keys:['nickname2','nickname2_from_chapter','nickname2_from_episode','nickname3','nickname3_from_chapter','nickname3_from_episode','status2']},
                {title:'Биография по аркам',icon:'📖',desc:'Что персонаж сделал в каждой арке. Пустое поле на странице не показывается.',keys:WK_ARC_LIST.filter(a=>a.kind==='main').map(a=>a.key)},
                {title:'Биография: филлеры',icon:'🎞️',desc:'Только для филлерных арок.',keys:WK_ARC_LIST.filter(a=>a.kind==='filler').map(a=>a.key)},
                {title:'Биография: фильмы',icon:'🎬',desc:'Только для полнометражных фильмов.',keys:WK_ARC_LIST.filter(a=>a.kind==='film').map(a=>a.key)},
                {title:'Биография: обложки',icon:'🖼️',desc:'Только для обложечных историй.',keys:WK_ARC_LIST.filter(a=>a.kind==='cover').map(a=>a.key)},
                {title:'Плоды',icon:'🍎',desc:'Ссылки на статьи плодов. Имя, изображение и описание подтягиваются автоматически. Третий плод (поздний) откроется только с указанной главы или эпизода.',keys:['fruit_article_id','fruit2_article_id','ts_fruit_article_id','ts_fruit_from_chapter','ts_fruit_from_episode']},
                {title:'Эффекты карточки и заголовка',icon:'✨',desc:'Эффекты при наклоне и постоянные, конструктор слоёв и частиц, шрифт и эффект заголовка. Раздел можно свернуть.',fx:true,keys:['card_fx','card_shine','title_fx']},
                {title:'Корабль и команда',icon:'⛵',desc:'Выбери статьи из «Полезного». Фото, название и описание корабля и команды подтянутся из них автоматически.',keys:['ship_article_id','ship2_article_id','team_article_id']},
                {title:'Дополнительные фото',icon:'🖼',desc:'Фото в самом низу статьи: детство, другой облик, важный момент. Только ссылка и короткая подпись; можно скрыть фото до нужной главы или серии.',keys:['gallery']},
                {title:'Связанные статьи',icon:'🔗',desc:'Отметь материалы, которые должны быть связаны с этой статьёй.',keys:['connect','map_hide']}
            ],
            story: [
                {title:'Основная информация',icon:'🧭',desc:'Название арки, изображение карточки с настройкой кадрирования, сага и диапазоны глав/эпизодов.',keys:['id','name','movie_id','image','image_position','saga','chapters','episodes','ongoing','filler','movie']},
                {title:'Полоска в списке сюжета',icon:'🎞',desc:'Широкая полоска арки в списке «Сюжет» (вид L). Можно задать другое фото и свой кадр, не меняя фото статьи. Всё необязательно: пустые поля берут фото и кадр статьи. Сдвиг 0–100 (50 — по центру), приближение 100–250.',keys:['strip_image','strip_position_x','strip_position','strip_zoom']},
                {title:'Содержание арки',icon:'📖',desc:'Описание и ключевые события.',keys:['description','key']},
                {title:'Эффекты карточки и заголовка',icon:'✨',desc:'Эффекты при наклоне и постоянные, конструктор слоёв и частиц, шрифт и эффект заголовка. Раздел можно свернуть.',fx:true,keys:['card_fx','card_shine','title_fx']},
                {title:'Связанные статьи',icon:'🔗',desc:'Выбери персонажей и другие материалы для связи с аркой.',keys:['characters','connect','map_hide']}
            ],
            reward: [
                {title:'Награда',icon:'💰',desc:'Укажи размер награды. Место в общем рейтинге и количество позиций рассчитываются автоматически по всем видимым наградам. КА рассчитывается автоматически.',keys:['reveal_rules','id','character_id','movie_id','reward','ka']},
                {title:'Изображение карточки',icon:'🖼️',desc:'Укажи отдельную картинку для карточки этой награды. Она не зависит от главного изображения персонажа. Вставь прямую ссылку на изображение.',keys:['reward_image']},
                {title:'Эффекты карточки и заголовка',icon:'✨',desc:'Эффекты при наклоне и постоянные, конструктор слоёв и частиц, шрифт и эффект заголовка. Раздел можно свернуть.',fx:true,keys:['card_fx','card_shine','title_fx']},
                {title:'Сюжетная принадлежность и появление',icon:'🗺️',desc:'Арка и сага вычисляются автоматически. Награда без главы, серии или фильма скрыта до уточнения.',keys:['saga','arc','saga_anime','arc_anime','appearance_chapter','appearance_episode']},
                {title:'Связанные статьи',icon:'🔗',desc:'Дополнительные связи с другими материалами вики.',keys:['connect']}
            ],
            card: [
                {title:'Карточка',icon:'🃏',desc:'Имя, коллекция, арка и редкость. Глава или эпизод появления прячут карточку до нужного прогресса (необязательно). Своя статья не обязательна.',keys:['id','name','collection','arc','rarity','chapter','episode','image','image_position']},
                {title:'Статья',icon:'🔗',desc:'Необязательно: какая статья откроется кнопкой на рубашке.',keys:['article_id']}
            ],
            fruit: [
                {title:'Основная информация',icon:'🍎',desc:'Главные поля статьи: ID, название, фотография с настройкой кадрирования и описание.',keys:['reveal_rules','id','name','movie_id','image','image_position','description']},
                {title:'Позднее раскрытие плода',icon:'🍎',desc:'Настоящее название, тип, текст и фото откроются с отдельной главы или серии.',keys:['name2','name2_from_chapter','name2_from_episode','description2','type2','image2']},
                {title:'Эффекты карточки и заголовка',icon:'✨',desc:'Эффекты при наклоне и постоянные, конструктор слоёв и частиц, шрифт и эффект заголовка. Раздел можно свернуть.',fx:true,keys:['card_fx','card_shine','title_fx']},
                {title:'Тип и владелец',icon:'👤',desc:'Выбери тип плода и владельца. Владельца можно найти по имени или ID.',keys:['type','owner']},
                {title:'Появление и сюжетная принадлежность',icon:'🗺️',desc:'Глава и эпизод появления; арки и саги манги и аниме вычисляются автоматически.',keys:['appearance','episode','saga','arc','saga_anime','arc_anime']},
                {title:'Связанные статьи',icon:'🔗',desc:'Персонажи, арки и другие материалы, связанные с плодом.',keys:['connect','map_hide']}
            ],
            useful: [
                {title:'Основная информация',icon:'💡',desc:'Главные поля статьи: ID, название, фотография с настройкой кадрирования и описание.',keys:['reveal_rules','id','name','movie_id','image','image_position','description']},
                {title:'Эффекты карточки и заголовка',icon:'✨',desc:'Эффекты при наклоне и постоянные, конструктор слоёв и частиц, шрифт и эффект заголовка. Раздел можно свернуть.',fx:true,keys:['card_fx','card_shine','title_fx']},
                {title:'Категория',icon:'🏷️',desc:'Выбери тип полезной статьи.',keys:['type']},
                {title:'Дьявольский плод',icon:'🍎',desc:'Если плод съел предмет, оружие или животное — привяжи статью плода. В статье появится блок «Дьявольский плод».',keys:['fruit_article_id']},
                {title:'Экипаж',icon:'⚓',desc:'Для команд, организаций и кораблей: по одному человеку в строке в виде «ID персонажа — должность». Если у человека нет статьи, пиши просто «Имя — должность». Приписка «@1050/1080» (глава/серия) прячет строку, пока человек не дойдёт до этого места; тогда же у персонажа появится связь с командой. Должность может меняться по ходу сюжета: «Старший мастер | Агент CP9 под прикрытием @345/243». Награды и общая сумма считаются сами. У корабля укажи капитанов и его команду.',keys:['crew','team']},
                {title:'Появление и сюжетная принадлежность',icon:'🗺️',desc:'Глава и эпизод появления; арки и саги манги и аниме вычисляются автоматически.',keys:['appearance_chapter','appearance_episode','saga','arc','saga_anime','arc_anime']},
                {title:'Дополнительные фото',icon:'🖼',desc:'Фото в самом низу статьи: карта, другой вид, важный момент. Только ссылка и короткая подпись; можно скрыть фото до нужной главы или серии.',keys:['gallery']},
                {title:'Связанные статьи',icon:'🔗',desc:'Связи с персонажами, арками, плодами и другими публикациями.',keys:['connect','map_hide']}
            ]
        };
        const fieldBucket=document.createElement('div');fieldBucket.innerHTML=fields;
        // Переносим иконки внутрь контрола, чтобы каждая однозначно относилась к своему полю.
        fieldBucket.querySelectorAll('.wiki-editor-field').forEach(field=>{
            const actions=field.querySelector('.wiki-editor-field-actions');
            if(!actions)return;
            const spoiler=actions.querySelector('.wiki-editor-spoiler');
            const preview=actions.querySelector('.wiki-image-preview-toggle');
            if(!spoiler&&!preview){actions.remove();return;}
            const key=field.dataset.editorField;
            const dock=document.createElement('span');
            dock.className='wiki-editor-control-actions';
            if(spoiler)dock.appendChild(spoiler);
            if(preview)dock.appendChild(preview);
            let target=null;
            if(key==='person_image_position'||key==='image_position'){
                // Crop sliders are editor controls, not article values: no spoiler toggle belongs here.
                dock.querySelectorAll('[data-field-spoiler]').forEach(toggle=>toggle.remove());
                if(!dock.children.length){actions.remove();return;}
                target=field.querySelector('.wiki-character-crop-control');
                if(target){target.classList.add('wiki-editor-control-target-crop');target.appendChild(dock);}
            } else {
                const searchable=field.querySelector('.wiki-search-select');
                if(searchable){
                    searchable.classList.add('wiki-editor-control-search');
                    searchable.appendChild(dock);
                    const searchInput=searchable.querySelector('.wiki-search-select-input');
                    if(searchInput)searchInput.style.paddingRight='67px';
                    target=searchable;
                } else {
                    target=field.querySelector('select[data-field]')
                        || field.querySelector('input[data-field]:not([type="hidden"]):not([type="range"])')
                        || field.querySelector('textarea[data-field]')
                        || field.querySelector('.wiki-linked-search');
                    if(target){
                        const shell=document.createElement('div');
                        shell.className='wiki-editor-control-shell';
                        target.parentNode.insertBefore(shell,target);
                        shell.appendChild(target);
                        shell.appendChild(dock);
                    }
                }
            }
            if(!target)actions.appendChild(dock);
            if(actions.children.length===0)actions.remove();
        });
        // В редакторе персонажей оставляем компактную боковую колонку рядом с фото.
        // В плодах и полезных статьях главы/эпизоды/арки/саги находятся в отдельном разделе ниже фото,
        // иначе из-за сериализации родительского crop-поля эти элементы появлялись дважды.
        if(activeType==='character'){
            const cropField=fieldBucket.querySelector('[data-editor-field="person_image_position"]');
            const cropEditor=cropField?.querySelector('.wiki-character-crop-editor');
            if(cropField&&cropEditor){
                const side=document.createElement('div');side.className='wiki-character-crop-side-fields';
                ['status','future_status','chapter','episode','saga','arc','saga_anime','arc_anime'].forEach(key=>{const field=fieldBucket.querySelector(`[data-editor-field="${key}"]`);if(field)side.appendChild(field);});
                cropEditor.appendChild(side);cropField.classList.add('wiki-character-crop-wide');
            }
        }
        const fieldHTML={};fieldBucket.querySelectorAll('[data-editor-field]').forEach(el=>fieldHTML[el.dataset.editorField]=el.outerHTML);
        const usedFields=new Set();
        const groupedFields=(sectionLayouts[activeType]||[]).map((section,index)=>{
            const inner=section.keys.filter(k=>fieldHTML[k]).map(k=>{usedFields.add(k);return fieldHTML[k];}).join('');
            if(!inner)return '';
            const addOptional = activeType==='character' && section.title==='Плоды' && !secondFruitPresent
                ? '<button type="button" class="wiki-editor-add-optional" data-add-optional="fruit2">＋ Добавить плод</button>'
                : (activeType==='character' && section.title==='Корабли и символика' && !secondShipPresent
                    ? '<button type="button" class="wiki-editor-add-optional" data-add-optional="ship2">＋ Добавить корабль</button>' : '');
            const wkSecSaved=(()=>{try{const m=JSON.parse(localStorage.getItem('wkEdSecV1')||'{}');return m&&typeof m[section.title]==='boolean'?m[section.title]:undefined;}catch(e){return undefined;}})();
            const collapsedByDefault = wkSecSaved!==undefined ? wkSecSaved : !(section.title==='Основная информация' || (activeType==='character' && section.title==='Фото по аркам'));
            return `<section class="wiki-editor-section${collapsedByDefault?' collapsed':''}" data-editor-section="${index}" data-wk-group="${section.group||'main'}"${section.fx?' data-wk-fx="1"':''}><header class="wiki-editor-section-head" role="button" tabindex="0" aria-expanded="${!collapsedByDefault}" data-toggle-section="${index}"><div class="wiki-editor-section-icon">${section.icon}</div><div class="wiki-editor-section-heading"><h4>${section.title}</h4></div><span class="wiki-editor-section-chevron">⌄</span></header><div class="wiki-editor-section-body"><div class="wiki-editor-fields">${inner}${addOptional}</div></div></section>`;
        }).join('');
        // Ranking is derived automatically from the complete visible reward list; no per-article inputs.
        const characterRewardRankPanel = '';
        const editorStorySaga=String(rawValue(obj,'saga')||'').trim().toLocaleLowerCase('ru-RU');
        const editorStoryIsMovie=activeType==='story' && ((rawValue(obj,'movie')===true || rawValue(obj,'movie')===1 || String(rawValue(obj,'movie')).toLowerCase()==='true') || editorStorySaga==='полнометражные фильмы');
        let editorFilmWatched=false;
        if(editorStoryIsMovie){
            try{const stored=localStorage.getItem('onePieceWikiFilmProgressV1');const parsed=stored!==null?JSON.parse(stored):window.__wikiFilmProgress;editorFilmWatched=Array.isArray(parsed)&&parsed.map(String).includes(String(rawValue(obj,'id')||''));}
            catch(e){editorFilmWatched=Array.isArray(window.__wikiFilmProgress)&&window.__wikiFilmProgress.map(String).includes(String(rawValue(obj,'id')||''));}
        }
        const editorFilmProgressMarkup=editorStoryIsMovie?`<section class="wiki-editor-film-progress"><div class="wiki-editor-film-progress-copy"><strong>🎬 Просмотр полнометражного фильма</strong><small>Личная отметка просмотра. Она влияет на третий круг прогресса в Каюте и сохраняется отдельно от содержания статьи.</small><span id="wikiEditorFilmProgressStatus" role="status">${editorFilmWatched?'Фильм отмечен просмотренным':'Фильм ещё не отмечен просмотренным'}</span></div><label class="wiki-editor-film-progress-toggle"><input id="wikiEditorMovieWatched" type="checkbox" data-film-id="${escapeHTMLLocal(String(rawValue(obj,'id')||''))}" ${editorFilmWatched?'checked':''}><span>Просмотрен</span></label></section>`:'';
        host.innerHTML=`<div class="wiki-editor-form-title"><div><div class="wiki-editor-kicker">${escapeHTMLLocal(collections[activeType].label)} · ${obj.__wikiDraft?'ЧЕРНОВИК':'РЕДАКТИРОВАНИЕ'}</div><h3>${isRecordSpoilerActive(obj,activeType)?'<span title="По вашему прогрессу статья ещё скрыта">🔒 </span>':''}${escapeHTMLLocal(getTitle(activeType,obj))}</h3><div class="wiki-editor-meta">ID: <code>${escapeHTMLLocal(rawValue(obj,'id'))}</code></div></div><div class="wiki-editor-form-title-actions"><span class="wiki-editor-unsaved-state" id="wikiEditorDirtyState">✓ Изменения не внесены</span><div class="wiki-editor-collapse-actions"><button type="button" class="wiki-editor-btn" data-collapse-all>Свернуть всё</button><button type="button" class="wiki-editor-btn" data-expand-all>Развернуть всё</button></div></div></div>${editorFilmProgressMarkup}<div class="wiki-editor-layout">${groupedFields}${characterRewardRankPanel}</div><div class="wiki-editor-footer"><div class="wiki-editor-footer-copy"><span id="wikiEditorSaveStatus" class="wiki-editor-save-status">Не сохранено</span></div><div class="wiki-editor-footer-actions"><button type="button" class="wiki-editor-btn danger" id="wikiEditorDelete">Удалить</button><button type="button" class="wiki-editor-btn primary" id="wikiEditorSave"><span>✓</span> Сохранить статью</button></div></div>`;
        // Bind before optional form decorators; a failure in a preview must not disable saving.
        host.querySelector('#wikiEditorSave')?.addEventListener('click',()=>saveEditorForm());
        host.querySelector('#wikiEditorDelete')?.addEventListener('click',deleteCurrentRecord);
        // Film watched state belongs to this reader, not to the article's shared metadata.
        const movieWatchedToggle=host.querySelector('#wikiEditorMovieWatched');
        movieWatchedToggle?.addEventListener('change',()=>{
            const filmId=String(movieWatchedToggle.dataset.filmId||'').trim();if(!filmId)return;
            let items=[];try{const stored=localStorage.getItem('onePieceWikiFilmProgressV1');const parsed=stored!==null?JSON.parse(stored):window.__wikiFilmProgress;items=Array.isArray(parsed)?parsed.map(String):[];}catch(e){items=Array.isArray(window.__wikiFilmProgress)?window.__wikiFilmProgress.map(String):[];}
            const seen=new Set(items);if(movieWatchedToggle.checked)seen.add(filmId);else seen.delete(filmId);
            items=[...seen];try{window.__wikiFilmProgress=items;}catch(e){}
            try{localStorage.setItem('onePieceWikiFilmProgressV1',JSON.stringify(items));}catch(e){}
            try{persist(false);}catch(e){}
            const status=host.querySelector('#wikiEditorFilmProgressStatus');if(status)status.textContent=movieWatchedToggle.checked?'Фильм отмечен просмотренным':'Фильм ещё не отмечен просмотренным';
            document.dispatchEvent(new CustomEvent('wiki:film-progress-updated',{detail:{id:filmId,watched:movieWatchedToggle.checked}}));
        });
        // Описание начинает с одной строки и растёт по мере ввода.
        const descriptionInput=host.querySelector('textarea[data-field="description"]');
        if(descriptionInput){
            const resizeDescription=()=>{descriptionInput.style.height='auto';descriptionInput.style.height=Math.max(38,descriptionInput.scrollHeight)+'px';};
            descriptionInput.addEventListener('input',resizeDescription);
            resizeDescription();
        }
        // Для диапазонов глав/эпизодов количество считается по введённым диапазонам и одиночным номерам.
        const storyRangeCountUpdaters=[];
        host.querySelectorAll('[data-story-range-count]').forEach(note=>{
            const key=note.dataset.storyRangeCount;
            const input=host.querySelector(`[data-field="${key}"]`);
            const kind=key==='chapters'?'chapter':'episode';
            const updateRangeCount=()=>{
                const ongoing=!!host.querySelector('[data-field="ongoing"]')?.checked;
                const count=storyRangeCount(input?.value||'');
                if(ongoing){
                    note.textContent=count?`Будет учтено: ${storyRussianCount(count,kind)} из уже вышедших. Арка останется отмеченной как продолжающаяся.`:`Укажи вышедшие номера/диапазоны, например 1170-1178 или 1170-1174,1176-1178. Арка останется отмеченной как продолжающаяся.`;
                }else{
                    note.textContent=count?`Будет учтено: ${storyRussianCount(count,kind)}. Пример: 10-15,18.`:'Пример: 10-15,18';
                }
            };
            storyRangeCountUpdaters.push(updateRangeCount);
            input?.addEventListener('input',updateRangeCount);
            updateRangeCount();
        });
        host.querySelector('[data-field="ongoing"]')?.addEventListener('change',()=>{
            storyRangeCountUpdaters.forEach(update=>update());
        });
        // Заголовки секций сворачивают и раскрывают блоки кликом или клавиатурой.
        const setSectionsCollapsed=collapsed=>host.querySelectorAll('.wiki-editor-section').forEach(section=>{section.classList.toggle('collapsed',collapsed);section.querySelector('[data-toggle-section]')?.setAttribute('aria-expanded',String(!collapsed));});
        host.querySelector('[data-collapse-all]')?.addEventListener('click',()=>setSectionsCollapsed(true));
        host.querySelector('[data-expand-all]')?.addEventListener('click',()=>setSectionsCollapsed(false));
        host.querySelectorAll('[data-toggle-section]').forEach(head=>{
            const toggle=()=>{const section=head.closest('.wiki-editor-section');if(!section)return;const collapsed=section.classList.toggle('collapsed');head.setAttribute('aria-expanded',String(!collapsed));};
            head.addEventListener('click',toggle);
            head.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle();}});
        });
        // Дополнительные плод и корабль раскрываются только по запросу пользователя.
        host.querySelectorAll('[data-add-optional]').forEach(btn=>btn.addEventListener('click',()=>{
            const group=btn.dataset.addOptional;
            host.querySelectorAll(`[data-editor-optional="${group}"]`).forEach(field=>field.hidden=false);
            btn.hidden=true;
            const first=host.querySelector(`[data-editor-optional="${group}"] [data-field]`);
            first?.focus();
            if(typeof updateDirtyIndicator==='function')updateDirtyIndicator();
        }));
        // Новая сага хранится в поле saga выбранной арки и становится доступной в списке после сохранения.
        host.querySelectorAll('[data-create-saga]').forEach(btn=>btn.addEventListener('click',()=>{
            const select=host.querySelector('[data-field="saga"]');
            if(!select)return;
            const entered=window.prompt('Название новой саги:','');
            if(entered===null)return;
            const name=entered.trim();
            if(!name){alert('Укажи название саги.');return;}
            const existing=Array.from(select.options).find(option=>String(option.value).trim().toLocaleLowerCase('ru')===name.toLocaleLowerCase('ru'));
            if(existing){select.value=existing.value;}
            else{select.add(new Option(name,name));select.value=name;}
            select.dispatchEvent(new Event('change',{bubbles:true}));
        }));
        // Предпросмотр изображений показывается прямо в форме редактора.
        host.querySelectorAll('[data-image-preview]').forEach(btn=>{
            const key=btn.dataset.imagePreview;
            const input=host.querySelector(`[data-field="${key}"]`);
            const box=host.querySelector(`[data-image-preview-box="${key}"]`);
            const img=box?.querySelector('img');
            const error=box?.querySelector('.wiki-image-preview-error');
            const status=host.querySelector(`[data-image-preview-status="${key}"]`);
            if(!input||!box||!img)return;
            const updateImage=()=>{
                const url=String(input.value||'').trim();
                img.onload=()=>{if(error)error.hidden=true;if(status)status.textContent='Изображение загружено';};
                img.onerror=()=>{if(error)error.hidden=false;if(status)status.textContent='Ошибка загрузки';};
                if(!url){img.removeAttribute('src');if(error)error.hidden=true;if(status)status.textContent='Вставь ссылку на изображение';return;}
                if(error)error.hidden=true;
                if(status)status.textContent='Загрузка…';
                img.src=url;
            };
            btn.addEventListener('click',()=>{
                const willShow=box.hidden;
                box.hidden=!willShow;
                btn.textContent=willShow?'✕':'🖼';
                btn.setAttribute('aria-label',willShow?'Скрыть предпросмотр изображения':'Предпросмотр изображения');
                btn.title=willShow?'Скрыть предпросмотр изображения':'Предпросмотр изображения';
                btn.setAttribute('aria-expanded',String(willShow));
                if(willShow)updateImage();
            });
            input.addEventListener('input',()=>{if(!box.hidden)updateImage();});
        });
        const cropConfig=activeType==='character'
            ? {y:'person_image_position',x:'person_image_position_x',zoom:'person_image_zoom',url:'person_link',type:'character'}
            : (['fruit','useful','story','card'].includes(activeType)?{y:'image_position',x:'image_position_x',zoom:'image_zoom',url:'image',type:activeType}:null);
        const cropPositionInput=cropConfig&&host.querySelector(`[data-field="${cropConfig.y}"]`);
        const cropPositionXInput=cropConfig&&host.querySelector(`[data-field="${cropConfig.x}"]`);
        const cropZoomInput=cropConfig&&host.querySelector(`[data-field="${cropConfig.zoom}"]`);
        const cropPreview=host.querySelector('[data-character-crop-preview]');
        if(cropConfig&&cropPositionInput&&cropPreview){
            const cropPreviewImage=cropPreview.querySelector('[data-character-crop-preview-img]');
            const cropPreviewEmpty=cropPreview.querySelector('[data-character-crop-preview-empty]');
            const cropValue=host.querySelector('[data-crop-y-value]');
            const cropXValue=host.querySelector('[data-crop-x-value]');
            const cropZoomValue=host.querySelector('[data-crop-zoom-value]');
            const imageUrlInput=host.querySelector(`[data-field="${cropConfig.url}"]`);
            const cropEditor=cropPreview.closest('.wiki-character-crop-editor');
            const syncCropPreviewFrame=()=>{
                let frame=null;
                if(cropConfig.type==='character'){
                    const card=Array.from(document.querySelectorAll('#characterList .character-grid-card')).find(node=>node.getAttribute('aria-label')===`Открыть статью: ${String(obj.name||'')}`);
                    frame=card?.querySelector('.character-grid-image-wrap');
                }else if(cropConfig.type==='fruit'){
                    const card=Array.from(document.querySelectorAll('#fruitsList .fruit-grid-card')).find(node=>node.getAttribute('aria-label')===`Открыть статью: ${String(obj.name||'')}`);
                    frame=card?.querySelector('.fruit-grid-image-wrap');
                }else if(cropConfig.type==='story'){
                    const id=String(rawValue(obj,'id')||'');
                    const card=Array.from(document.querySelectorAll('#storyList [data-story-arc-id], #storyList .story-arc-child .character-item')).find(node=>String(node.dataset.storyArcId||'')===id||String(node.getAttribute('onclick')||'').includes(`openStoryArticle('${id}')`));
                    frame=card?.querySelector('.story-card-thumb');
                }else if(cropConfig.type==='useful'){
                    let id=String(rawValue(obj,'id')||'');try{id=encodeURIComponent(id)}catch(e){}
                    const card=Array.from(document.querySelectorAll('#usefulList [data-useful-id]')).find(node=>{try{return decodeURIComponent(node.dataset.usefulId||'')===String(rawValue(obj,'id')||'')}catch(e){return node.dataset.usefulId===id}});
                    frame=card?.querySelector('.useful-catalog-image-wrap');
                    // Все карточки «Полезного» одного размера: если этой нет на странице, берём рамку любой другой.
                    if(!frame)frame=document.querySelector('#usefulList.useful-display-grid .useful-catalog-image-wrap');
                }
                const rect=frame?.getBoundingClientRect();
                // Для плодов, сюжетных арок и полезных статей размеры не зависят от нераскрытой/скрытой карточки.
                let frameWidth=196,frameHeight=214;
                if(cropConfig.type==='card'){frameWidth=150;frameHeight=215;}else if(cropConfig.type==='fruit'){
                    frameWidth=196;
                    frameHeight=window.matchMedia('(max-width:380px)').matches?136:(window.matchMedia('(max-width:760px)').matches?152:192);
                }else if(cropConfig.type==='useful'){
                    // Как в каталоге «Полезного»: карточка 3 : 4, картинка заполняет её целиком.
                    frameWidth=196;frameHeight=Math.round(196*4/3);
                    if(rect&&rect.width>=1&&rect.height>=1){frameWidth=Math.round(rect.width*100)/100;frameHeight=Math.round(rect.height*100)/100;}
                }else if(cropConfig.type==='story'){
                    frameWidth=196;
                    frameHeight=window.matchMedia('(max-width:380px)').matches?140:(window.matchMedia('(max-width:760px)').matches?156:178);
                    if(document.getElementById('storyList')?.classList.contains('story-display-grid')&&rect&&rect.width>=1&&rect.height>=1){frameWidth=Math.round(rect.width*100)/100;frameHeight=Math.round(rect.height*100)/100;}
                }else if(cropConfig.type==='character'){
                    frameWidth=196;frameHeight=window.matchMedia('(max-width:620px)').matches?187:(window.matchMedia('(max-width:380px)').matches?168:214);
                }
                if(cropConfig.type==='character'&&rect&&rect.width>=1&&rect.height>=1){frameWidth=Math.round(rect.width*100)/100;frameHeight=Math.round(rect.height*100)/100;}
                {const hzK = { character: 'c', story: 's', fruit: 'f', useful: 'u' }[cropConfig.type]; if (hzK && document.documentElement.classList.contains('wk-hz-' + hzK)) { const wmax = Math.max(frameWidth, frameHeight); frameWidth = wmax; frameHeight = Math.round(wmax * 3 / 4); }}
                {/* Компактный редактор показывает превью уменьшенным, но с теми же пропорциями, что у настоящей карточки, — кадр совпадает. */const k=Math.min(1,150/frameWidth);cropPreview.style.setProperty('width',Math.round(frameWidth*k)+'px','important');cropPreview.style.setProperty('height',Math.round(frameHeight*k)+'px','important');cropPreview.style.maxWidth='100%';cropPreview.style.marginInline='auto';cropPreview.style.setProperty('--wk-crop-k',String(k));}
                if(cropPreviewImage){
                    cropPreviewImage.style.setProperty('object-fit','cover','important');
                    cropPreviewImage.style.setProperty('padding',cropConfig.type==='useful'?(3*Math.min(1,150/frameWidth)).toFixed(2)+'px':'0','important');
                    cropPreviewImage.style.setProperty('box-sizing','border-box','important');
                }
                if(cropEditor){const availableWidth=cropEditor.getBoundingClientRect().width;if(window.matchMedia('(max-width:720px)').matches||availableWidth<690)cropEditor.style.gridTemplateColumns='minmax(0,1fr)';else cropEditor.style.gridTemplateColumns=`minmax(175px,.78fr) ${frameWidth}px minmax(220px,1.22fr)`;}
            };
            const updateCropPreview=()=>{
                syncCropPreviewFrame();
                const parsed=Number(cropPositionInput.value),position=Number.isFinite(parsed)?Math.max(0,Math.min(100,parsed)):50;
                const parsedX=Number(cropPositionXInput?.value),positionX=Number.isFinite(parsedX)?Math.max(0,Math.min(100,parsedX)):50;
                const parsedZoom=Number(cropZoomInput?.value),zoom=Number.isFinite(parsedZoom)?Math.max(100,Math.min(250,parsedZoom)):100;
                if(cropValue)cropValue.textContent=position+'%';if(cropXValue)cropXValue.textContent=positionX+'%';if(cropZoomValue)cropZoomValue.textContent=zoom+'%';
                const effectiveZoom=cropConfig.type==='card'?100+(zoom-100)*0.4:zoom;
                if(cropPreviewImage){cropPreviewImage.style.setProperty('object-position',`${positionX}% ${position}%`,'important');cropPreviewImage.style.setProperty('transform',`scale(${effectiveZoom/100})`,'important');cropPreviewImage.style.setProperty('transform-origin',`${positionX}% ${position}%`,'important');}
                const url=String(imageUrlInput?.value||'').trim(),valid=/^(https?:\/\/|data:image\/)/i.test(url);
                if(!cropPreviewImage||!valid){if(cropPreviewImage){cropPreviewImage.hidden=true;cropPreviewImage.removeAttribute('src');}if(cropPreviewEmpty){cropPreviewEmpty.hidden=false;cropPreviewEmpty.textContent=url?'Укажи прямую ссылку на изображение (http/https)':'Укажи ссылку на изображение выше';}return;}
                cropPreviewImage.onload=()=>{cropPreviewImage.hidden=false;if(cropPreviewEmpty)cropPreviewEmpty.hidden=true;};cropPreviewImage.onerror=()=>{cropPreviewImage.hidden=true;if(cropPreviewEmpty){cropPreviewEmpty.hidden=false;cropPreviewEmpty.textContent='Не удалось загрузить изображение';}};
                if(cropPreviewImage.getAttribute('src')!==url)cropPreviewImage.src=url;else if(cropPreviewImage.complete&&cropPreviewImage.naturalWidth){cropPreviewImage.hidden=false;if(cropPreviewEmpty)cropPreviewEmpty.hidden=true;}
            };
            cropPositionInput.addEventListener('input',updateCropPreview);cropPositionXInput?.addEventListener('input',updateCropPreview);cropZoomInput?.addEventListener('input',updateCropPreview);imageUrlInput?.addEventListener('input',updateCropPreview);updateCropPreview();requestAnimationFrame(syncCropPreviewFrame);
            if(cropConfig.type!=='card')window.addEventListener('resize',syncCropPreviewFrame,{passive:true});
        }
        const updateDirtyIndicator=()=>{
            const state=host.querySelector('#wikiEditorDirtyState');if(!state)return;
            let dirty=false;
            host.querySelectorAll('[data-field]').forEach(el=>{
                const k=el.dataset.field;let cur=el.type==='checkbox'?String(el.checked):(el.multiple?Array.from(el.selectedOptions).map(o=>o.value).join(','):String(el.value??''));
                let original=fieldText(rawValue(obj,k));if(Array.isArray(rawValue(obj,k)))original=rawValue(obj,k).join(',');if(host.__wkBase&&Object.prototype.hasOwnProperty.call(host.__wkBase,k))original=host.__wkBase[k];
                if(cur!==String(original??''))dirty=true;
            });
            
            host.querySelectorAll('[data-field-spoiler]').forEach(ch=>{if(!!ch.checked!==((obj.__wikiFieldSpoilers||[]).includes(ch.dataset.fieldSpoiler)))dirty=true;});
            state.textContent=dirty?'● Есть несохранённые изменения':'✓ Все изменения сохранены';state.classList.toggle('dirty',dirty);state.classList.toggle('clean',!dirty);
        };
        const updateDerivedAppearanceContext=(initial)=>{
            if(activeType==='card'){
                const el=host.querySelector('[data-field="arc"]');if(!el)return;
                const values={arc:el.value,chapter:host.querySelector('[data-field="chapter"]')?.value,episode:host.querySelector('[data-field="episode"]')?.value};
                const context=deriveAppearanceContext('card',values);
                if((context.hasManga||context.hasAnime)&&context.arc&&(initial!==true||!el.value)){
                    if(!Array.from(el.options).some(o=>o.value===context.arc))el.add(new Option(context.arc,context.arc));
                    if(el.value!==context.arc){el.value=context.arc;el.dispatchEvent(new Event('input',{bubbles:true}));}
                }
                updateDirtyIndicator();return;
            }
            if(!['character','reward','fruit','useful'].includes(activeType))return;
            const soft=initial===true;
            const values={};Object.keys(schemas[activeType]||{}).forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);values[k]=el?el.value:rawValue(obj,k);});
            const context=deriveAppearanceContext(activeType,values);
            if(soft){
                ['arc','saga','arc_anime','saga_anime'].forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);if(el&&!String(el.value||'').trim()&&context.hasInput&&context[k])el.value=context[k];});
            } else if(context.hasInput){
                ['arc','saga','arc_anime','saga_anime'].forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);if(el)el.value=context[k]||'';});
            } else {
                ['arc','saga','arc_anime','saga_anime'].forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);if(el)el.value='';});
            }
            updateDirtyIndicator();
        };
        contextInputKeys(activeType).forEach(key=>{
            const input=host.querySelector(`[data-field="${key}"]`);
            input?.addEventListener('input',updateDerivedAppearanceContext);
            input?.addEventListener('change',updateDerivedAppearanceContext);
        });
        if(['character','reward','fruit','useful','card'].includes(activeType))updateDerivedAppearanceContext(true);
        host.querySelectorAll('[data-field], [data-field-spoiler], [data-linked-id], #wikiArticleSpoiler').forEach(el=>{el.addEventListener('input',updateDirtyIndicator);el.addEventListener('change',updateDirtyIndicator);});
        // «Без изменений» = как форма выглядела сразу после открытия. Автоматические пересчёты (арка, сага по главе,
        // подстановка старых эффектов) не считаются правкой и не превращают статью в черновик при закрытии.
        host.__wkBase=null;host.__wkBaseId=editingId;
        const wkSnap=()=>{const b={};host.querySelectorAll('[data-field]').forEach(el=>{const k=el.dataset.field;if(!k)return;b[k]=el.type==='checkbox'?String(el.checked):(el.multiple?Array.from(el.selectedOptions).map(o=>o.value).join(','):String(el.value??''));});return b;};
        const wkTouched={};host.addEventListener('input',e=>{if(e.isTrusted&&e.target&&e.target.dataset&&e.target.dataset.field)wkTouched[e.target.dataset.field]=1;},true);host.addEventListener('change',e=>{if(e.isTrusted&&e.target&&e.target.dataset&&e.target.dataset.field)wkTouched[e.target.dataset.field]=1;},true);
        host.addEventListener('pointerdown',()=>{wkTouched.__any=1;},{capture:true,once:true});host.addEventListener('keydown',()=>{wkTouched.__any=1;},{capture:true,once:true});
        const wkBaseId=editingId;
        setTimeout(()=>{if(String(editingId)!==String(wkBaseId)||!host.isConnected)return;if(wkTouched.__any)return;host.__wkBase=wkSnap();host.__wkBaseId=wkBaseId;updateDirtyIndicator();},450);
        updateDirtyIndicator();
        host.querySelectorAll('[data-field-spoiler]').forEach(ch=>ch.addEventListener('change',()=>{const field=ch.dataset.fieldSpoiler;const val=host.querySelector(`[data-field="${field}"]`);if(ch.checked&&val&&!String(val.value||'').trim()){ch.checked=false;alert('Сначала заполни поле, затем отмечай его спойлером.');}const icon=ch.parentElement?.querySelector('span');if(icon)icon.textContent=ch.checked?'🔒':'◉';}));
        host.querySelectorAll('[data-search-select]').forEach(picker=>{
            const input=picker.querySelector('[data-search-select-input]');
            const hidden=picker.querySelector('input[type="hidden"][data-field]');
            const results=picker.querySelector('[data-search-select-results]');
            const options=Array.from(picker.querySelectorAll('[data-option-value]'));
            const empty=picker.querySelector('.wiki-search-select-empty');
            const close=()=>{results.hidden=true;input?.setAttribute('aria-expanded','false');};
            const filter=()=>{
                const q=String(input?.value||'').trim().toLocaleLowerCase('ru');let count=0;
                options.forEach(option=>{const match=!q||option.dataset.optionSearch.includes(q);option.hidden=!match;if(match)count++;});
                if(empty)empty.hidden=count>0;
                results.hidden=false;input?.setAttribute('aria-expanded','true');
            };
            input?.addEventListener('focus',filter);
            input?.addEventListener('input',()=>{if(hidden)hidden.value='';filter();updateDirtyIndicator();});
            picker.addEventListener('click',event=>{
                const option=event.target.closest('[data-option-value]');if(!option)return;
                if(hidden)hidden.value=option.dataset.optionValue||'';
                if(input)input.value=option.querySelector('span')?.textContent||option.dataset.optionValue||'';
                close();updateDirtyIndicator();hidden?.dispatchEvent(new Event('change',{bubbles:true}));
            });
            input?.addEventListener('keydown',event=>{
                if(event.key==='Escape'){close();return;}
                if(event.key==='Enter'&&!results.hidden){event.preventDefault();const first=options.find(o=>!o.hidden);first?.click();}
            });
            document.addEventListener('click',event=>{if(!picker.contains(event.target))close();});
        });
        host.querySelectorAll('.wiki-linked-picker').forEach(linkedPicker=>{
            const hidden=linkedPicker.querySelector('input[type="hidden"][data-field]');
            const groupsHost=linkedPicker.querySelector('.wiki-linked-groups');
            const search=linkedPicker.querySelector('[data-linked-search]');
            const BATCH_SIZE=60;
            const selectedIds=()=>new Set(String(hidden.value||'').split(',').map(x=>x.trim()).filter(Boolean));
            const selectedHost=linkedPicker.querySelector('[data-linked-selected]');
            const renderSelectedChips=()=>{
                if(!selectedHost)return;
                const chosen=Array.from(selectedIds());
                const rows=types.flatMap(t=>allRecords(t).map(x=>({type:t,id:String(rawValue(x,'id')||''),title:String(getTitle(t,x)||rawValue(x,'id')||''),hidden:!isPublicLinkedRecordVisible(x,t)})));
                const map=new Map(rows.map(r=>[r.id,r]));
                selectedHost.innerHTML=chosen.map(id=>{const row=map.get(id);const label=row?`${row.hidden?'🔒 ':''}${collections[row.type].icon} ${row.title}${row.hidden?' · СПОЙЛЕР':''}`:`⚠️ Не найден: ${id}`;return `<span class="wiki-linked-chip ${row?'':'is-missing'} ${row?.hidden?'is-spoiler-link':''}"><span title="${escapeHTMLLocal(id)}">${escapeHTMLLocal(label)}</span><button type="button" data-remove-linked-id="${escapeHTMLLocal(id)}" aria-label="Удалить связь ${escapeHTMLLocal(id)}" title="Удалить связь">×</button></span>`;}).join('');
                selectedHost.hidden=chosen.length===0;
            };
            // Справочники собираются и сортируются один раз на форму; поиск затем
            // фильтрует готовый массив, а не пересобирает всю базу при каждом символе.
            const linkRecordsCache=new Map();
            const sortedRecordsFor=(type)=>{
                if(!linkRecordsCache.has(type)){
                    const rows=allRecords(type)
                        .map(x=>({x,id:String(rawValue(x,'id')||''),title:(!isPublicLinkedRecordVisible(x,type)?'🔒 [СПОЙЛЕР] ':'')+String(getTitle(type,x)||rawValue(x,'id')||'')}))
                        .sort((a,b)=>a.title.localeCompare(b.title,'ru'));
                    linkRecordsCache.set(type,rows);
                }
                return linkRecordsCache.get(type);
            };
            const matchingRecords=(details)=>{
                const type=details.dataset.linkType;
                const q=String(search?.value||'').trim().toLocaleLowerCase('ru');
                return sortedRecordsFor(type).filter(row=>!q||(row.title+' '+row.id).toLocaleLowerCase('ru').includes(q));
            };
            const updateCategoryBadges=()=>{
                const chosen=selectedIds();
                const count=linkedPicker.querySelector('[data-linked-count]');
                if(count)count.textContent=`Выбрано: ${chosen.size}`;
                linkedPicker.querySelectorAll('.wiki-link-category').forEach(details=>{
                    const type=details.dataset.linkType;
                    const n=allRecords(type).filter(x=>chosen.has(String(rawValue(x,'id')))).length;
                    const badge=details.querySelector('summary span');if(badge)badge.textContent=n?`${n} выбрано`:'';
                });
                renderSelectedChips();
            };
            const renderCategoryBatch=(details,reset=false,recordsOverride=null)=>{
                const box=details.querySelector('.wiki-link-category-items');if(!box)return;
                if(reset){box.innerHTML='';details.dataset.rendered='0';}
                const records=recordsOverride||matchingRecords(details);
                const start=Number(details.dataset.rendered||0);
                const slice=records.slice(start,start+BATCH_SIZE);
                const chosen=selectedIds();
                if(start===0&&!records.length){box.innerHTML='<div class="wiki-link-empty">Ничего не найдено.</div>';details.dataset.rendered='0';return;}
                const items=slice.map(row=>{
                    const title=collections[details.dataset.linkType].icon+' '+row.title;
                    return `<label class="wiki-link-choice" data-link-search="${escapeHTMLLocal((title+' '+row.id).toLocaleLowerCase('ru'))}"><input type="checkbox" data-linked-id="${escapeHTMLLocal(row.id)}" ${chosen.has(row.id)?'checked':''}><span>${escapeHTMLLocal(title)}</span><small>${escapeHTMLLocal(row.id)}</small></label>`;
                }).join('');
                box.querySelector('[data-link-load-more]')?.remove();
                if(reset)box.innerHTML='';
                if(items)box.insertAdjacentHTML('beforeend',items);
                const rendered=start+slice.length;
                details.dataset.rendered=String(rendered);
                if(rendered<records.length){
                    const more=document.createElement('button');more.type='button';more.className='wiki-link-load-more';more.dataset.linkLoadMore='';more.textContent=`Показать ещё (${rendered} из ${records.length})`;
                    box.appendChild(more);
                }
                const oldMeta=box.querySelector('.wiki-link-list-meta');oldMeta?.remove();
                const meta=document.createElement('div');meta.className='wiki-link-list-meta';meta.textContent=`Показано ${Math.min(rendered,records.length)} из ${records.length}`;box.appendChild(meta);
            };
            // При сворачивании удаляем строки из DOM: отмеченные ID уже сохранены
            // в скрытом поле, поэтому выбор не теряется.
            linkedPicker.querySelectorAll('.wiki-link-category').forEach(details=>{
                details.addEventListener('toggle',()=>{
                    const box=details.querySelector('.wiki-link-category-items');if(!box)return;
                    if(details.open)renderCategoryBatch(details,true);
                    else{box.innerHTML='';details.dataset.rendered='0';}
                });
            });
            linkedPicker.addEventListener('change',event=>{
                const checkbox=event.target.closest('[data-linked-id]');
                if(!checkbox)return;
                const chosen=selectedIds();
                if(checkbox.checked)chosen.add(checkbox.dataset.linkedId);else chosen.delete(checkbox.dataset.linkedId);
                hidden.value=Array.from(chosen).join(',');
                updateCategoryBadges();
                if(typeof updateDirtyIndicator==='function')updateDirtyIndicator();
            });
            linkedPicker.addEventListener('click',event=>{
                const remove=event.target.closest('[data-remove-linked-id]');
                if(remove){
                    event.preventDefault();const id=remove.dataset.removeLinkedId;const chosen=selectedIds();chosen.delete(id);hidden.value=Array.from(chosen).join(',');
                    linkedPicker.querySelectorAll('[data-linked-id]').forEach(box=>{if(box.dataset.linkedId===id)box.checked=false;});
                    updateCategoryBadges();updateDirtyIndicator();return;
                }
                const more=event.target.closest('[data-link-load-more]');if(!more)return;
                event.preventDefault();const details=more.closest('.wiki-link-category');if(details)renderCategoryBatch(details,false);
            });
            if(search)search.addEventListener('input',()=>{
                const q=search.value.trim().toLocaleLowerCase('ru');
                linkedPicker.querySelectorAll('.wiki-link-category').forEach(details=>{
                    if(!q){details.open=false;const box=details.querySelector('.wiki-link-category-items');if(box)box.innerHTML='';details.dataset.rendered='0';return;}
                    const matches=matchingRecords(details);
                    const hasMatches=matches.length>0;
                    details.open=hasMatches;
                    if(hasMatches)renderCategoryBatch(details,true,matches);
                    else{const box=details.querySelector('.wiki-link-category-items');if(box)box.innerHTML='<div class="wiki-link-empty">Совпадений нет.</div>';details.dataset.rendered='0';}
                });
            });
            updateCategoryBadges();
        });
        const rewardInput=host.querySelector('[data-field="reward"]'); const kaInput=host.querySelector('[data-field="ka"]');
        if(activeType==='reward'&&rewardInput&&kaInput){const updateKA=()=>{const amount=parseRewardAmount(rewardInput.value);kaInput.value=amount?String(Math.round((amount/20000000)*100)/100):'0';};rewardInput.setAttribute('inputmode','text');rewardInput.placeholder='Например: 60 млн или 60000000';rewardInput.addEventListener('input',updateKA);}

    }
    // Правка прямо в статье: чтение и сохранение через тот же конвейер, что и у редактора
    window.__wkInlineRead=function(type,id){
        const o=allRecords(type).find(x=>String(rawValue(x,'id'))===String(id));if(!o)return null;
        const r={};Object.keys(schemas[type]).forEach(k=>{r[k]=k==='arc_photos'?photoText1243(rawValue(o,k)):fieldText(rawValue(o,k));});return r;
    };
    window.__wkInlineOptions=function(type,key){const set={};allRecords(type).forEach(r=>{const v=String(fieldText(rawValue(r,key))||'').trim();if(v)set[v]=1;});return Object.keys(set).sort((x,y)=>x.localeCompare(y,'ru'));};
    window.__wkInlineList=function(){const o=[];types.forEach(t=>{allRecords(t).forEach(r=>{o.push({id:String(rawValue(r,'id')||''),name:String(getTitle(t,r)||''),type:t});});});return o;};
    window.__wkNewArticle=function(type){ if(!collections[type])return false; openManager(type); if(!document.getElementById('wikiEditorOverlay')||!document.getElementById('wikiEditorOverlay').classList.contains('open'))return false; newRecord(type); return true; };
    window.__wkInlineSave=function(type,id,vals){
        if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit()){const a=window.__wkArticleEditAccess1265?.();alert('Статья не сохранена. '+(a?.message||'Сессия редактора не подтверждена.')+(a?.code?' ['+a.code+']':''));return false;}
        vals={...vals};
        if(type==='character'){
            const orig=window.__wkInlineRead(type,id), guard=window.WKArcPhotoGuard1243;
            if(!orig||!guard){alert('Проверка фотографий недоступна. Обнови страницу; статья не сохранена.');return false;}
            syncPhotoArcs1243();
            const inArticle=document.body.classList.contains('wk-ie-on')&&appArticleState&&appArticleState.type===type&&String(appArticleState.id)===String(id);
            const panel=inArticle?document.querySelector('#characterArticleContent .wk-ie-panel'):null;
            const result=guard.inline(panel,orig,vals,window.__wkDeckFirstArc?.(id)||'');
            if(!result.ok){if(window.__wkArticlePhotoError1246)window.__wkArticlePhotoError1246(type,id,result.errors.map(e=>e.i+1));guard.report(result,panel);return false;}
            if(result.changed){vals.arc_photos=result.text;Object.assign(vals,result.primary);}
        }
        if(!document.getElementById('wikiEditorOverlay')) buildModal();
        activeType=type;editingId=String(id);managerSpoilerMode=false;settingsMode=false;
        renderEditorForm();
        const host=document.getElementById('wikiEditorForm');if(!host)return false;
        Object.keys(vals).forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);if(el)el.value=vals[k];});
        return saveEditorForm({inline1243:true});
    };
    let editorSaving1265=false;
    function editorSaveNotice1265(message,code,diagnose=true){
        const host=document.getElementById('wikiEditorForm');if(!host)return;
        let note=host.querySelector('#wkEditorSaveNotice1265');
        if(!note){note=document.createElement('div');note.id='wkEditorSaveNotice1265';note.setAttribute('role','alert');note.style.cssText='display:flex!important;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;margin:6px 0;background:#44232b;color:#ffe7e7;border:1px solid #e28c98;border-radius:9px;line-height:1.4;font-size:13px';note.innerHTML='<span style="flex:1 1 240px" data-msg></span><button type="button" class="wiki-editor-btn" data-backup>Скачать черновик</button><button type="button" class="wiki-editor-btn" data-diag>Диагностика</button><button type="button" class="wiki-editor-btn" data-dismiss>×</button>';const title=host.querySelector('.wiki-editor-form-title');if(title)title.after(note);else host.prepend(note);note.querySelector('[data-backup]').onclick=()=>{try{editorFormBackup1265();}catch(e){alert('Не удалось скачать черновик. Не закрывай редактор.');}};note.querySelector('[data-diag]').onclick=()=>{try{window.__wkOpenArticleDiagnostics1246?.();}catch(e){console.warn(e);}};note.querySelector('[data-dismiss]').onclick=()=>note.remove();}
        note.querySelector('[data-msg]').textContent=message+(code?' ['+code+']':'');
        if(diagnose)try{window.__wkArticleFormError1265?.(activeType,editingId,code);}catch(e){}
    }
    function saveEditorForm(options1243){
        if(editorSaving1265)return false;
        editorSaving1265=true;const state={local:false,phase:"access"};
        const host=document.getElementById('wikiEditorForm');host?.querySelector('#wkEditorSaveNotice1265')?.remove();
        try{
            if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit()){
                const access=window.__wkArticleEditAccess1265?.()||{code:'article-auth-not-ready',message:'Права или сессия редактора не подтверждены.'};
                editorSaveNotice1265('Статья не сохранена. '+access.message,access.code);alert('Статья не сохранена. '+access.message+'\nКод: '+access.code);return false;
            }
            const ok=saveEditorFormCore1265(options1243,state);
            if(!ok&&!host?.querySelector('#wkEditorSaveNotice1265'))editorSaveNotice1265('Сохранение остановлено. Проверь сообщения и обязательные поля; текущая форма не закрыта.','',false);
            return ok;
        }catch(e){
            console.error('Editor save v1265:',e);
            const name=e&&/^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(e.name||'')?e.name:'editor-save-error';
            // Only disclose a JS identifier from known ReferenceError formats; never article values or tokens.
            const match=name==='ReferenceError'?String(e.message||'').match(/^(?:([A-Za-z_$][\w$]{0,59}) is not defined|Can't find variable: ([A-Za-z_$][\w$]{0,59})|Cannot access '([A-Za-z_$][\w$]{0,59})' before initialization)$/):null;
            const symbol=match&&(match[1]||match[2]||match[3]);
            const code=name+'-'+state.phase+(symbol?'-'+symbol.replace(/\$/g,'_'):'');
            const message=(state.local?'Правки записаны в браузере, но обновление интерфейса завершилось ошибкой. Проверка Firebase продолжается отдельно.':'Сохранение прервано ошибкой редактора. Текущие поля не закрыты; скачай черновик.')+' Этап: '+state.phase+(symbol?'. Переменная: '+symbol:'')+'.';
            editorSaveNotice1265(message,code,!state.local);alert(message+'\nКод: '+code);return false;
        }finally{if(!state.local&&state.rollback){try{state.rollback();window.__wikiRawRecordClear?.();window.__wikiSpoilerMemoClear?.();}catch(e){console.error('Editor rollback v1265:',e);}}editorSaving1265=false;}
    }
    function saveEditorFormCore1265(options1243,state){
        // The same access gate is checked before any mutation, even on indirect calls.
        if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit())return false;
        state.phase='identity';
        const obj=wikiArticleTarget1205(allRecords(activeType),editingId);if(!obj){alert('Статья не найдена или ID неоднозначен.');return false;}
        const host=document.getElementById('wikiEditorForm');
        const oldId=String(rawValue(obj,'id'));
        const newId=String(host.querySelector('[data-field="id"]')?.value||'').trim();
        if(!newId){alert('ID не может быть пустым.');return false;}
        if(wikiEditorIdConflict1206(allRecords(activeType),obj,newId)){alert('ID конфликтует с другой записью в Firebase.');return false;}
        if(oldId!==newId&&!obj.__wikiDraft&&!confirm('Изменить ID существующей статьи? Старые ссылки и избранное могут перестать работать.'))return false;
        if(types.some(t=>allRecords(t).some(x=>x!==obj&&String(rawValue(x,'id')||'').trim()===newId))){alert('Такой ID уже используется. ID должен быть уникальным среди всех разделов.');return false;}
        const title=String(host.querySelector('[data-field="name"]')?.value||'').trim();
        if(['character','story','fruit','useful','card'].includes(activeType)&&!title){alert('Заполни название статьи.');return false;}
        state.phase='photos';
        let photos1243=null;
        if(activeType==='character'){
            const guard=window.WKArcPhotoGuard1243;
            if(!guard){alert('Модуль проверки фотографий не загрузился. Обнови страницу; статья не сохранена.');return false;}
            syncPhotoArcs1243();
            const orig=window.__wkInlineRead(activeType,oldId), first=window.__wkDeckFirstArc?.(oldId)||'';
            const hidden=host.querySelector('[data-field="arc_photos"]');
            if(!orig||!hidden){alert('Поле фотографий не найдено. Статья не сохранена.');return false;}
            photos1243=options1243?.inline1243?guard.inline(null,orig,{arc_photos:hidden.value},first):guard.full(host,orig,first);
            if(!photos1243.ok){if(window.__wkArticlePhotoError1246)window.__wkArticlePhotoError1246(activeType,editingId,photos1243.errors.map(e=>e.i+1));guard.report(photos1243,host);return false;}
        }
        state.phase='fields';
        const legacyCharacterFruitFields = ['fruit', 'fruit_link', 'fruit2', 'fruit2_link'];
        const fieldSpoilers = activeType === 'character'
            ? (obj.__wikiFieldSpoilers || []).filter(k => legacyCharacterFruitFields.includes(k))
            : [];
        const nextValues={};
        Object.keys(schemas[activeType]).forEach(k=>{
            const el=host.querySelector(`[data-field="${k}"]`);if(!el)return;
            let val=el.type==='checkbox'?el.checked:((k==='connect'||k==='map_hide')?String(el.value||'').split(/[,;\n\r]+/).map(x=>x.trim()).filter(Boolean):(['characters'].includes(k)&&el.multiple?Array.from(el.selectedOptions).map(o=>o.value):el.value));
            if(['connect','characters','map_hide'].includes(k) && !Array.isArray(val)) val=val.split(/[,;\n\r]+/).map(x=>x.trim()).filter(Boolean);
            else if(k==='reward') val=parseRewardAmount(val);
            else if(['ka','rank','rank_total'].includes(k)) val=val===''?0:Number(val);
            nextValues[k]=val;
            if(host.querySelector(`[data-field-spoiler="${k}"]`)?.checked) fieldSpoilers.push(k);
        });
        if(photos1243){nextValues.arc_photos=photos1243.text;if(photos1243.changed)Object.assign(nextValues,photos1243.primary);}
        ['card_fx_hue','card_shine_hue','title_fx_hue'].forEach(k=>{const el=host.querySelector(`[data-field="${k}"]`);if(el)nextValues[k]=String(el.value||'').trim();});
        if(activeType==='story'){
            if(String(nextValues.saga||'').trim()==='Полнометражные фильмы') { nextValues.movie=true; nextValues.filler=true; }
            if(nextValues.movie) nextValues.filler=true;
        }
        if('reveal_rules' in nextValues&&!wkValidateReveal1555(nextValues.reveal_rules)){alert('Пороги раскрытия: некорректный JSON или отсутствует положительная глава/эпизод.');return false;}
        state.phase='context';
        setContextValuesOnSave(activeType,nextValues);
        // Статус «Анимация» ставится сам: есть эффекты на карточке или заголовке — есть статус, нет — снимается.
        if(activeType==='character'&&typeof nextValues.status==='string'&&typeof window.__wkHasFx==='function'){const st=splitStatus(nextValues.status).filter(x=>x!=='Анимация');if(window.__wkHasFx({...cleanRecord(obj),...nextValues}))st.push('Анимация');nextValues.status=st.join(', ');}
        if(activeType==='character'&&['fruit_article_id','fruit2_article_id','ts_fruit_article_id'].some(k=>String(nextValues[k]??'').trim())){['status','status2'].forEach(k=>{if(typeof nextValues[k]==='string')nextValues[k]=splitStatus(nextValues[k]).filter(x=>!isFruitToken(x)).join(', ');});}
        state.phase='validation';
        const candidate=normalizeRecord(activeType,{...cleanRecord(obj),...nextValues,id:newId,__wikiFieldSpoilers:fieldSpoilers,__wikiSpoiler:!!host.querySelector('#wikiArticleSpoiler')?.checked});
        const candidateIssues=dataIssuesForRecord(activeType,candidate,obj).filter(issue=>issue.code!=='duplicate-id'&&issue.code!=='duplicate-id-global'&&!(activeType==='card'&&issue.code==='duplicate-title'));
        if(candidateIssues.length){
            const uniqueMessages=[...new Set(candidateIssues.map(issue=>`${fieldLabels[issue.field]||issue.field}: ${issue.message}`))];
            if(!confirm(`Проверка связей нашла ${uniqueMessages.length} проблему(ы):\n\n${uniqueMessages.slice(0,8).join('\n')}${uniqueMessages.length>8?'\n…':''}\n\nСохранить статью с этими проблемами?`))return false;
        }
        state.phase='apply';
        const oldConnectIds=rawValue(obj,'connect');
        // Local failure must not leave partially changed in-memory articles to be
        // silently included in the next save. Capture only records this operation touches.
        const touched=new Set([obj]);
        if(Object.prototype.hasOwnProperty.call(nextValues,'connect'))[...connectList(oldConnectIds),...connectList(nextValues.connect)].forEach(id=>{const hit=findAnyRecord(id);if(hit)touched.add(hit.record);});
        if(activeType==='character')characters.forEach(x=>{const v=rawValue(x,'excel_order');if(v===''||v===null||v===undefined||!Number.isFinite(Number(v)))touched.add(x);});
        const checkpoints=[...touched].map(r=>({r,props:Object.getOwnPropertyDescriptors(r),raw:r.__wikiRaw,rawProps:r.__wikiRaw?Object.getOwnPropertyDescriptors(r.__wikiRaw):null}));
        state.rollback=()=>{for(const c of checkpoints){for(const k of Reflect.ownKeys(c.r))if(!Object.prototype.hasOwnProperty.call(c.props,k))delete c.r[k];Object.defineProperties(c.r,c.props);if(c.raw){for(const k of Reflect.ownKeys(c.raw))if(!Object.prototype.hasOwnProperty.call(c.rawProps,k))delete c.raw[k];Object.defineProperties(c.raw,c.rawProps);}}editingId=oldId;};
        Object.keys(nextValues).forEach(k=>{obj[k]=nextValues[k];});
        if(Object.prototype.hasOwnProperty.call(nextValues,'connect'))syncBackLinks(String(oldId),String(newId),oldConnectIds,nextValues.connect);
        if(activeType==='reward'){const amount=parseRewardAmount(nextValues.reward);obj.reward=amount;obj.ka=amount?Math.round((amount/20000000)*100)/100:0;}
        if(activeType==='story'){delete obj.chapter_count;delete obj.episode_count;obj.chapters=cleanStoryRangeInput(obj.chapters);obj.episodes=cleanStoryRangeInput(obj.episodes);}
        obj.__wikiFieldSpoilers=fieldSpoilers;
        const wasDraft = !!obj.__wikiDraft;
        obj.__wikiDraft=false;
        if (wasDraft && !obj.__wikiCreatedAt) obj.__wikiCreatedAt = new Date().toISOString();
        if (activeType === 'character') {
            // Migrate local characters created by older editor versions that
            // had a creation timestamp but no excel_order, then place the newest first.
            const validOrders = characters
                .map(x => Number(rawValue(x, 'excel_order')))
                .filter(Number.isFinite);
            let nextOrder = Math.max(0, ...validOrders);
            const missingOrders = characters.filter(x => {
                const value = rawValue(x, 'excel_order');
                return value === '' || value === null || value === undefined || !Number.isFinite(Number(value));
            });
            missingOrders.sort((a, b) => String(a.__wikiCreatedAt || '').localeCompare(String(b.__wikiCreatedAt || '')));
            missingOrders.forEach(x => { x.excel_order = ++nextOrder; });
            // A just-saved draft is guaranteed to receive an order even if an
            // imported record had a malformed/blank order value.
            if (wasDraft && !Number.isFinite(Number(rawValue(obj, 'excel_order')))) {
                obj.excel_order = ++nextOrder;
            }
        }
        obj.__wikiSpoiler=false;obj.__wikiFieldSpoilers=[];
        if(oldId!==newId){editingId=newId;}
        state.phase='local-write';
        const localSaveSucceeded=persist(false);if(!localSaveSucceeded){editorSaveNotice1265('Не удалось сохранить изменения в браузере. Скачай черновик.','editor-local-write-failed');alert('Не удалось сохранить изменения в браузере. Редактор остаётся открытым. Скачай черновик JSON.');return false;}state.local=true;state.phase='render';refreshWiki();if(activeType==='story'&&typeof renderStoryStats==='function')renderStoryStats();renderManagerList();renderEditorForm();
        // Re-render an already-open character article immediately after its reward record changes.
        // Otherwise the saved rank exists in local data, but the visible article keeps its old HTML.
        if(typeof openCharacterArticle==='function' && appArticleState && appArticleState.type==='character'){
            if(activeType==='reward') {
                openCharacterArticle(appArticleState.id, 'characters');
            } else if(activeType==='character' && [oldId, newId].includes(String(appArticleState.id))) {
                openCharacterArticle(newId, 'characters');
            }
        }
        const status=document.getElementById('wikiEditorSaveStatus');if(status){status.textContent=window.WIKI_CLOUD_ENABLED?'Сохранено локально · ожидает Firebase':'Сохранено локально';status.className='wiki-editor-save-status'+(window.WIKI_CLOUD_ENABLED?'':' success');if(window.__wkPaintArticleWrite1242)window.__wkPaintArticleWrite1242();}
        return true;
    }
    function deleteCurrentRecord(){
        if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit())return;
        const obj=wikiArticleTarget1205(allRecords(activeType),editingId);if(!obj){alert('Статья не найдена или ID неоднозначен.');return;}
        if(!confirm(`Удалить статью «${getTitle(activeType,obj)}»? Это действие нельзя отменить без резервной копии.`))return;
        exportJSON(); // резервная копия перед удалением
        const oldFav1206=favoriteKeys.slice(),oldHidden1206=activeType==='fruit'&&hiddenFruitIds.has(rawValue(obj,'id'));
        const arr=allRecords(activeType);const i=arr.indexOf(obj);if(i>=0)arr.splice(i,1);
        if(activeType==='fruit' && hiddenFruitIds) hiddenFruitIds.delete(rawValue(obj,'id'));
        if(activeType==='character') favoriteKeys=favoriteKeys.filter(k=>!k.endsWith(':'+editingId));
        editingId=null;if(!persist(false)){if(i>=0)arr.splice(i,0,obj);favoriteKeys=oldFav1206;if(oldHidden1206)hiddenFruitIds.add(rawValue(obj,'id'));editingId=String(rawValue(obj,'id'));rebuildMaps();alert('Удаление не сохранено. Статья возвращена; резервная копия создана.');return;}refreshWiki();if(activeType==='story'&&typeof renderStoryStats==='function')renderStoryStats();renderManager();
    }
    function downloadBlob(blob, filename){
        const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    }
    function exportJSON(){
        const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json;charset=utf-8'});
        downloadBlob(blob,'one_piece_wiki_backup_'+new Date().toISOString().slice(0,10)+'.json');
    }
    function replaceArrayInitializerInHTML(source, variableName, literal) {
        const marker = new RegExp('\\bconst\\s+' + variableName + '\\s*=');
        const match = marker.exec(source);
        if (!match) throw new Error('Не найдена исходная таблица ' + variableName);
        const eq = source.indexOf('=', match.index);
        const start = source.indexOf('[', eq + 1);
        if (start < 0) throw new Error('Не найден массив ' + variableName);
        let depth = 0, quote = '', escaped = false;
        for (let i = start; i < source.length; i++) {
            const ch = source[i];
            if (quote) {
                if (escaped) escaped = false;
                else if (ch === '\\') escaped = true;
                else if (ch === quote) quote = '';
                continue;
            }
            if (ch === '"' || ch === "'" || ch === '`') quote = ch;
            else if (ch === '[') depth++;
            else if (ch === ']' ) {
                depth--;
                if (depth === 0) return source.slice(0, start) + literal + source.slice(i + 1);
            }
        }
        throw new Error('Не удалось обработать массив ' + variableName);
    }
    // v1113: preserve the single-file export even when live styles are cached separately.
    // v1117: restore independent source blocks from the adjacent-resource bundles.
    function wkSplitBundle1117(node, source, type){
        const meta=JSON.parse(node.getAttribute('data-wk-bundle1117'));
        if(!Array.isArray(meta)||!meta.length) throw new Error('Invalid bundle manifest');
        let cursor=0;
        return meta.map(part=>{
            const marker='/* wk-bundle1117-part: '+part.id+' */\n';
            const start=source.indexOf(marker,cursor);
            if(start<0 || !Number.isSafeInteger(part.length) || part.length<0) throw new Error('Invalid bundle boundary: '+part.id);
            const from=start+marker.length+(type==='js'?6:0);
            if(type==='js' && source.slice(start+marker.length,from)!=='try {\n') throw new Error('Invalid JS bundle');
            const body=source.slice(from,from+part.length);
            cursor=from+part.length;
            if(body.length!==part.length || source[cursor]!=='\n') throw new Error('Invalid bundle length: '+part.id);
            const el=document.createElement(type==='css'?'style':'script');
            if(!part.noId) el.id=part.id;
            el.textContent=type==='css'?body.replace(/<\/style/gi,'<\\/style'):body;
            return el;
        });
    }
    async function wkInlineStaticCSS1113(doc){
        const links=Array.from(doc.querySelectorAll('link[data-wk-static-css]'));
        const styles=await Promise.all(links.map(async link=>{
            const live=document.getElementById(link.id);
            const url=new URL(link.getAttribute('href'),document.baseURI);
            let css;
            try {
                const response=await fetch(url.href,{credentials:'same-origin'});
                if(!response.ok) throw new Error('HTTP '+response.status);
                css=await response.text();
                if(!css.trim() || /^\s*<!doctype|^\s*<html/i.test(css)) throw new Error('Invalid CSS');
            } catch(e) {
                if(link.hasAttribute('data-wk-bundle1117')) throw new Error('Не удалось загрузить пакет '+link.id+' для экспорта.');
                try { css=Array.from(live.sheet.cssRules,r=>r.cssText).join('\n'); }
                catch(_) { throw new Error('Не удалось включить стили '+link.id+' в экспорт. Откройте сайт с установленными файлами assets/css/.'); }
                if(!css.trim()) throw new Error('Пустые стили '+link.id);
            }
            // v1116: rebase shipped direct WebP paths for the portable HTML.
            if(link.hasAttribute('data-wk-rebase-webp')) css=css.replace(/(url\(\s*['"]?)\.\.\/\.\.\/webp\//gi,'$1./assets/webp/');
            if(link.hasAttribute('data-wk-bundle1117')) return wkSplitBundle1117(link,css,'css');
            const st=document.createElement('style'); if(!link.hasAttribute('data-wk-original-no-id')) st.id=link.id;
            // CSS can contain literal closing-style text inside a string. Escape it for HTML serialization.
            st.textContent=css.replace(/<\/style/gi,'<\\/style');
            return st;
        }));
        links.forEach((link,i)=>link.replaceWith(...(Array.isArray(styles[i])?styles[i]:[styles[i]])));
    }
    // v1114: restore the external classic scripts in their original positions for portable export.
    async function wkInlineStaticJS1114(doc){
        const scripts=Array.from(doc.querySelectorAll('script[data-wk-static-js]'));
        const sources=await Promise.all(scripts.map(async node=>{
            try {
                const url=new URL(node.getAttribute('src'),document.baseURI);
                const response=await fetch(url.href,{credentials:'same-origin'});
                if(!response.ok) throw new Error('HTTP '+response.status);
                const source=await response.text();
                const marker='/* wk-static-js v'+node.getAttribute('data-wk-static-js')+': '+node.id+' */\n';
                if(!source.startsWith(marker) || /<\/script/i.test(source)) throw new Error('Invalid JavaScript resource');
                return source;
            } catch(e) { throw new Error('Не удалось включить модуль '+node.id+' в экспорт. Проверьте файлы assets/js/.'); }
        }));
        const restored=scripts.map((node,i)=>node.hasAttribute('data-wk-bundle1117')?wkSplitBundle1117(node,sources[i],'js'):null);
        scripts.forEach((node,i)=>{
            if(restored[i]) { node.replaceWith(...restored[i]); return; }
            const script=document.createElement('script');
            if(!node.hasAttribute('data-wk-original-no-id')) script.id=node.id;
            script.textContent=sources[i];
            node.replaceWith(script);
        });
    }
    async function exportHTMLWithData(){
        try {
            // Commit any edited form values before taking the portable snapshot.
            // snapshot() serializes records, not unsaved text sitting in the form.
            const editorOverlay = document.getElementById('wikiEditorOverlay');
            const dirtyState = document.getElementById('wikiEditorDirtyState');
            if (editorOverlay?.classList.contains('open') && dirtyState?.classList.contains('dirty')) {
                const saved = saveEditorForm();
                if (saved !== true) {
                    alert('HTML не создан: текущая статья не сохранена. Исправь обязательные поля или сохрани статью и повтори экспорт.');
                    return;
                }
            }
            const backup = snapshot();
            if(!backup.collections || !Array.isArray(backup.collections.story)) throw new Error('Не удалось собрать список сюжетных арок.');
            // Protect the catalogue if an older browser session lost movie records from its in-memory list.
            let originalBackup=null;
            try {
                const node=document.getElementById('wikiEmbeddedBackup');
                if(node) originalBackup=JSON.parse(String(node.textContent||''));
            } catch(e) {}
            const movieLike=row => !!(row && (row.movie===true || row.movie===1 || row.movie==='true' || String(row.saga||'').trim()==='Полнометражные фильмы'));
            const storyRows=backup.collections.story;
            const currentIds=new Set(storyRows.map(row=>String(row.id||'')).filter(Boolean));
            const originalMovies=(originalBackup && originalBackup.collections && Array.isArray(originalBackup.collections.story))
                ? originalBackup.collections.story.filter(movieLike) : [];
            let restoredMovieRecords=0;
            originalMovies.forEach(row=>{
                const id=String(row.id||'');
                if(id && !currentIds.has(id)) { storyRows.push(JSON.parse(JSON.stringify(row))); currentIds.add(id); restoredMovieRecords++; }
            });
            backup.filmProgress=Array.isArray(backup.filmProgress)?[...new Set(backup.filmProgress.map(String))]:[];
            const expectedMovieIds=storyRows.filter(movieLike).map(row=>String(row.id||'')).filter(Boolean);
            if(!expectedMovieIds.length) throw new Error('В текущих данных не найдены полнометражные фильмы. Экспорт остановлен, чтобы не создавать неполный HTML.');

            const data = JSON.stringify(backup).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
            const portableAccentData = JSON.stringify(backup.accentSettings && typeof backup.accentSettings === 'object' ? backup.accentSettings : {}).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
            const portableRewardColorData = JSON.stringify(backup.rewardRankColors && typeof backup.rewardRankColors === 'object' ? backup.rewardRankColors : rewardRankColors).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
            const embedded = '<!-- WIKI_DATA_BACKUP -->\n<script id="wikiEmbeddedBackup" type="application/json">' + data + '<' + '/script>\n<script id="wiki-portable-accent-fallback">window.__wikiPortableAccentSettings=' + portableAccentData + ';window.__wikiPortableRewardRankColors=' + portableRewardColorData + ';<' + '/script>\n';
            const doc = document.documentElement.cloneNode(true);
            doc.removeAttribute('data-wk-fx-hidden1124');
            doc.querySelectorAll('[data-wk-fx-off1124]').forEach(el=>el.removeAttribute('data-wk-fx-off1124'));
            doc.setAttribute('data-wiki-portable-baked', 'true');
            // Tie the imported localStorage marker to this exact exported snapshot.
            // A new export gets a new id, so stale colors cached for an older export cannot win.
            doc.setAttribute('data-wiki-portable-id', String(backup.updatedAt || new Date().toISOString()));
            doc.querySelector('#wikiEditorOverlay')?.remove();
            doc.querySelector('#wikiEmbeddedBackup')?.remove();
            doc.querySelector('#wiki-portable-accent-fallback')?.remove();
            // В экспорт не должно попадать то, что сайт дорисовывает при запуске: иначе с каждым экспортом файл
            // распухает копиями стилей и разметки, а при открытии на секунду виден старый вид.
            try { stripRuntimeArtifacts(doc); } catch (e) { console.warn('Очистка экспорта:', e); }
            {const w=document.createTreeWalker(doc,NodeFilter.SHOW_COMMENT),dead=[];while(w.nextNode())if(/WIKI_DATA_BACKUP/.test(w.currentNode.nodeValue))dead.push(w.currentNode);dead.forEach(n=>n.remove());}
            const head = doc.querySelector('head');
            if (!head) throw new Error('Не удалось найти head в HTML.');
            head.insertAdjacentHTML('beforeend', embedded);
            await wkInlineStaticCSS1113(doc);
            await wkInlineStaticJS1114(doc);
            // The restored immutable data script will repopulate this node on load.
            if(doc.getElementById('wk-ship-facts1115')) { const factsNode=doc.getElementById('wkShipFacts'); if(factsNode) factsNode.textContent=''; }
            let output = '<!doctype html>\n' + doc.outerHTML;
            const variableByType = { character: 'characters', story: 'storyArcs', reward: 'rewards', fruit: 'fruits', useful: 'usefulArticles', card: 'deckCards' };
            for (const type of types) {
                const variableName = variableByType[type];
                const rows = Array.isArray(backup.collections[type]) ? backup.collections[type] : [];
                const literal = JSON.stringify(rows).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
                output = replaceArrayInitializerInHTML(output, variableName, literal);
            }
            const hiddenLiteral = JSON.stringify(Array.isArray(backup.hiddenFruitIds) ? backup.hiddenFruitIds : []).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
            output = replaceArrayInitializerInHTML(output, 'hiddenFruitIds', hiddenLiteral);
            // Verify the finished output still contains every movie and watched-film state.
            const missedMovieIds=expectedMovieIds.filter(id=>!output.includes('"id":"'+id.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"'));
            if(missedMovieIds.length) throw new Error('Проверка экспорта не прошла: не все фильмы попали во встроенные данные HTML ('+missedMovieIds.join(', ')+').');
            if(!output.includes('"filmProgress":')) throw new Error('Проверка экспорта не прошла: не найдено состояние просмотра фильмов.');
            const counts = Object.fromEntries(types.map(t => [t, Array.isArray(backup.collections[t]) ? backup.collections[t].length : 0]));
            const total = Object.values(counts).reduce((a, b) => a + b, 0);
            downloadBlob(new Blob([output], {type:'text/html;charset=utf-8'}), 'OnePieceWiki_with_data_' + new Date().toISOString().slice(0,10) + '.html');
            alert('Создан HTML со встроенными данными.\n\nВключено записей: ' + total + '\nПерсонажи: ' + counts.character + '\nСюжет: ' + counts.story + '\nПолнометражные фильмы: ' + expectedMovieIds.length + (restoredMovieRecords ? ' (восстановлено недостающих: ' + restoredMovieRecords + ')' : '') + '\nНаграды: ' + counts.reward + '\nПлоды: ' + counts.fruit + '\nПолезное: ' + counts.useful + '\nОтметок просмотра фильмов сохранено: ' + backup.filmProgress.length + '\n\nПроверка экспорта пройдена: фильмы включены в HTML.');
        } catch(e) { alert('Не удалось создать HTML с данными: ' + e.message); }
    }
    function stripRuntimeArtifacts(doc){
        const kill=sel=>doc.querySelectorAll(sel).forEach(n=>n.remove());
        // элементы, которые модули создают сами при каждом запуске
        kill('#wkToasts, #wkMe, #wkMeMenu, #wkEditSite, #wikiSiteFooter, #wk-useful-cloned-style, [id^="extension-"]');
        // Portable exports contain the inlined scripts, not their network preload hints.
        kill('link[data-wk-startup-preload1277],link[data-wk-hub-preload1278]');
        // дополнительные вкладки Каюты (Сетка, Топы, Статистика) модули добавляют сами — вместе с обработчиками
        kill('button.wk-extra-tab[data-wk-cabin-tab], section.wk-pane[id^="wkCabinPane"]');
        doc.querySelectorAll('.ios-nav-back, .ios-nav-title, .ios-nav-fav, .ios-backdrop, .ios-cab-menu, .ios-search-cancel').forEach(n=>{ if(!n.querySelector('[id]')) n.remove(); });
        // списки и статьи заново рисуются из данных — в файле их хранить не нужно
        ['favoritesList','recentVisitsList','cabinProgressDashboard','cabinStorylineMount','achievementSections','wkNextMedals','wkCabinPaneStats',
         'characterList','mobileCharacterStatusFilter','storyList','rewardsList','fruitsList','usefulList','usefulTypeControls','wiki-named-accent-rules',
         'characterArticleContent','storyArticleContent','fruitArticleContent','usefulArticleContent'].forEach(id=>{ const n=doc.querySelector('#'+CSS.escape(id)); if(n) n.textContent=''; });
        // одинаковые <style> (стили редактора добавляются при каждом открытии) — оставляем последний; пустые и от расширений браузера убираем
        const seen=new Map();
        doc.querySelectorAll('style').forEach(st=>{
            const t=st.textContent||'';
            if((!t.trim() && !st.id) || /\.imageye-selected\b/.test(t)){ st.remove(); return; }
            if(!t.trim()) return;
            if(seen.has(t)) seen.get(t).remove();
            seen.set(t, st);
        });
        // пустые переносы строк в <head> накапливались бы с каждым экспортом
        const headEl=doc.querySelector('head');
        if(headEl) [...headEl.childNodes].forEach(n=>{ if(n.nodeType===3 && !n.nodeValue.trim()) n.remove(); });
        // состояние текущего сеанса
        doc.classList.remove('wk-boot','ios-app');
        const body=doc.querySelector('body');
        if(body){ body.classList.remove('wiki-editor-open'); if(!body.getAttribute('class')) body.removeAttribute('class'); if(!body.getAttribute('style')) body.removeAttribute('style'); }
    }
    function importJSON(event){
        const file=event.target.files?.[0];if(!file)return;
        if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit()){event.target.value='';return;}
        const reader=new FileReader();reader.onerror=()=>{event.target.value='';alert('Не удалось прочитать файл.');};reader.onload=()=>{try{
            if(typeof window.__wikiCanEdit==='function'&&!window.__wikiCanEdit())return;
            const data=JSON.parse(String(reader.result||''));const prepared1206=wikiEditorImport1206(data,types,normalizeRecord);
            const counts1206=types.map(t=>collections[t].label+': '+allRecords(t).length+' → '+prepared1206[t].length).join('\n');
            if(!confirm('Импорт заменит текущие локальные данные. Перед импортом будет создан экспорт JSON.\n\n'+counts1206+'\n\nПродолжить?'))return;
            exportJSON();
            types.forEach(t=>replaceArray(collections[t].array,prepared1206[t]));
            if(Array.isArray(data.hiddenFruitIds)){hiddenFruitIds.clear();data.hiddenFruitIds.forEach(x=>hiddenFruitIds.add(x));}
            if(data.accentSettings&&typeof data.accentSettings==='object'){accentSettings={...data.accentSettings};try{localStorage.setItem(ACCENT_KEY,JSON.stringify(accentSettings));}catch(e){}}
            if(data.rewardRankColors&&typeof data.rewardRankColors==='object'){rewardRankColors={...DEFAULT_REWARD_RANK_COLORS,...data.rewardRankColors};try{localStorage.setItem(REWARD_RANK_COLOR_KEY,JSON.stringify(rewardRankColors));}catch(e){}}
            if(data.spoilerProgress&&typeof data.spoilerProgress==='object'){spoilerProgress=normalizeSpoilerProgress(data.spoilerProgress);try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(_e){}try{localStorage.setItem(SPOILER_PROGRESS_KEY,JSON.stringify(spoilerProgress));hasLocalSpoilerProgress=true;}catch(e){}}
            if(Array.isArray(data.filmProgress)){const restoredFilms=[...new Set(data.filmProgress.map(String))];try{window.__wikiFilmProgress=restoredFilms;}catch(e){}try{localStorage.setItem('onePieceWikiFilmProgressV1',JSON.stringify(restoredFilms));}catch(e){}}
            /* v613: импорт раньше не возвращал фото достижений и свои достижения */
            try{
                if(data.medalArt&&typeof data.medalArt==='object'){
                    let oldM={};try{oldM=JSON.parse(localStorage.getItem('onePieceWikiMedalArtV1')||'{}')||{};}catch(_e){}
                    const defs=window.__wikiMedalArtDefaults||{},live=window.__wikiAchievementMedalArt||(window.__wikiAchievementMedalArt={});
                    Object.keys(oldM).forEach(k=>{if(!(k in data.medalArt)&&defs[k])live[k]=defs[k];});
                    Object.keys(data.medalArt).forEach(k=>{if(data.medalArt[k])live[k]=data.medalArt[k];});
                    localStorage.setItem('onePieceWikiMedalArtV1',JSON.stringify(data.medalArt));
                }
                if(Array.isArray(data.customAchievements)){window.__wikiCustomAchievements=data.customAchievements;localStorage.setItem('onePieceWikiCustomAchievementsV1',JSON.stringify(data.customAchievements));}
                document.dispatchEvent(new CustomEvent('wiki:custom-achievements-updated'));
            }catch(_e){console.warn('import medals',_e);}
            rebuildMaps();const imported1206=persist(false);refreshWiki();applyAccentSettings();renderManager();if(!imported1206){alert('Импорт в память выполнен, но не сохранён в браузере. Используй экспорт JSON; предыдущая копия была предложена перед импортом.');return;}alert('Резервная копия импортирована.'+((data.medalArt||data.customAchievements)?' Фото и свои достижения тоже вернулись. Если что-то не обновилось на экране, обнови страницу.':''));
        }catch(e){alert('Ошибка импорта: '+e.message);}finally{event.target.value='';}};reader.readAsText(file,'utf-8');
    }

    /* Normalize the baked-in portable snapshot before attempting localStorage/JSON restoration.
       This is the fallback for Android viewers that do not expose application/json script nodes. */
    types.forEach(t => replaceArray(collections[t].array, collections[t].array.map(x => normalizeRecord(t, x))));
    /* Restore local changes before re-rendering the page. */
    restoreSaved();
    rebuildMaps();
    applyAccentSettings();
    // Изменения формы не требуют повторно перекрашивать всю страницу. Для каталога
    // объединяем несколько DOM-мутаций в один проход на кадр прокрутки/отрисовки.
// A single deadline/animation frame; requests can accelerate, never postpone, pending work.
function createAccentQueue1202(run, env) {
    let timer=null, frame=null, due=Infinity, pending=false, stopped=false;
    function cancel() {
        if(timer!==null) env.clearTimeout(timer);
        if(frame!==null) env.cancelAnimationFrame(frame);
        timer=frame=null; due=Infinity;
    }
    function flush() {
        cancel();
        if(stopped || !pending) return;
        pending=false; run();
    }
    function request(delay=0) {
        pending=true;
        if(stopped || frame!==null) return;
        const next=env.now()+Math.max(0,delay);
        if(timer!==null && due<=next) return;
        cancel(); due=next;
        timer=env.setTimeout(()=>{
            timer=null; due=Infinity;
            if(!stopped) frame=env.requestAnimationFrame(flush);
        },Math.max(0,delay));
    }
    return {request,flush,discard(){cancel();pending=false;},pause(){stopped=true;cancel();},resume(){stopped=false;if(pending)request(0);},
        state(){return {pending,stopped,scheduled:timer!==null||frame!==null};}};
}
    // One queue for catalog, article and deck mutations. No independent idle/fast callback.
    let accentBootPending=false, accentLast1202=0, accentAttached1202=false;
    let accentPageHidden1202=false;
    const accentQueue1202=createAccentQueue1202(()=>{
        if(document.documentElement.classList.contains('wk-boot')){accentBootPending=true;return;}
        accentBootPending=false; accentLast1202=performance.now(); window.__wkAccLast=accentLast1202;
        try{applyAccentSettings();}catch(e){console.warn(e);}
    },{now:()=>performance.now(),setTimeout:(f,t)=>setTimeout(f,t),clearTimeout:id=>clearTimeout(id),
        requestAnimationFrame:f=>requestAnimationFrame(f),cancelAnimationFrame:id=>cancelAnimationFrame(id)});
    window.__wikiAccentBootFlush=()=>{
        if(!accentBootPending&&!accentQueue1202.state().pending)return;
        // The boot caller may flush before removing wk-boot; paint synchronously as before.
        accentBootPending=false; accentQueue1202.discard();
        try{applyAccentSettings();accentLast1202=performance.now();window.__wkAccLast=accentLast1202;}catch(e){console.warn(e);}
    };
    applyRewardRankColors();
    const CARDQ1202='.character-item,.fruit-item,.useful-item,.story-saga-item';
    const ACCQ1202=CARDQ1202+',.character-status-badge,.fruit-type-badge,.fruit-type,.useful-type-badge,.useful-type,.story-count-badge,button[data-status],.status-stat-button,.fruit-stat-button,.useful-stat-button,[data-wiki-accent],[data-spoiler-open-id],[data-spoiler-clear-id],[data-spoiler-clear-field],[data-editor-field],[data-diagnostic-id],.article,[id$="Article"],[id$="ArticleContent"]';
    const IGNOREQ1202='#wikiEditorOverlay,#wikiStoryHere,.sg-head,.sg-nav,.wk-pg,.wk-ci-row,.wk-amb-p';
    const accentObserver1202=typeof MutationObserver==='undefined'?null:new MutationObserver(records=>{
        let relevant=false, fast=false, nonDeck=false;
        for(const r of records){
            const t=r.target;
            if(t?.closest?.(IGNOREQ1202))continue;
            let match=!!t?.closest?.(ACCQ1202), card=false;
            for(const n of r.addedNodes){
                if(n.nodeType!==1||n.closest?.(IGNOREQ1202))continue;
                if(n.matches?.(CARDQ1202)||n.querySelector?.(CARDQ1202))card=true;
                if(card||n.matches?.(ACCQ1202)||n.querySelector?.(ACCQ1202))match=true;
            }
            if(!match)continue;
            relevant=true;
            if(!(t?.id!=='wkCabinPaneDeck'&&t?.closest?.('#wkCabinPaneDeck'))){nonDeck=true;if(card)fast=true;}
        }
        if(!relevant)return;
        if(document.documentElement.classList.contains('wk-boot')){accentBootPending=true;return;}
        accentQueue1202.request(fast?0:nonDeck?Math.max(0,1500-(performance.now()-accentLast1202)):900);
    });
    function syncAccentObserver1202(){
        const visible=!document.hidden&&!accentPageHidden1202;
        if(!visible){
            if(accentAttached1202){accentObserver1202.disconnect();accentAttached1202=false;}
            accentQueue1202.pause();return;
        }
        accentQueue1202.resume();
        if(accentObserver1202&&!accentAttached1202&&document.body){
            accentObserver1202.observe(document.body,{childList:true,subtree:true});accentAttached1202=true;
            // Changes while disconnected are covered by one catch-up paint.
            accentQueue1202.request(0);
        }
    }
    document.addEventListener('visibilitychange',syncAccentObserver1202);
    window.addEventListener('pagehide',()=>{accentPageHidden1202=true;syncAccentObserver1202();});
    window.addEventListener('pageshow',()=>{accentPageHidden1202=false;syncAccentObserver1202();});
    syncAccentObserver1202();
    window.__wkAccentObserver1202=()=>({...accentQueue1202.state(),attached:accentAttached1202,bootPending:accentBootPending});

    /* Dynamic spoiler visibility is shared with public page renderers. */
    window.__wikiIsSpoilerActive=(record,type)=>isRecordSpoilerActive(record,type);
    document.addEventListener('wiki:film-progress-updated',()=>{try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(e){}try{refreshWiki();}catch(e){}});
    window.__wikiHasHiddenSpoilerContent=(record,type)=>hasCurrentlyHiddenSpoilerContent(record,type);
    window.__wikiSpoilerAuditMode=()=>spoilerAuditMode;
    /* Filter article-level spoilers from all ordinary catalog/search paths. */
    const originalFunctions={
        characters:window.getFilteredCharacters,
        rewards:window.getFilteredRewards,
        fruits:window.getFilteredFruits,
        useful:window.getFilteredUsefulArticles,
        storySearch:window.applyStorySearch,
        globalSearch:window.renderGlobalSearchResults,
        openCharacter:window.openCharacterArticle,
        openStory:window.openStoryArticle,
        openFruit:window.openFruitArticle,
        openUseful:window.openUsefulArticle,
        favorites:window.renderFavoritesList,
        recent:window.renderRecentVisits
    };
    if(originalFunctions.characters) window.getFilteredCharacters=function(){return originalFunctions.characters().filter(x=>!isRecordSpoilerActive(x,'character'));};
    if(originalFunctions.rewards) window.getFilteredRewards=function(){return originalFunctions.rewards().filter(x=>{
        if(!isPublicLinkedRecordVisible(x,'reward')) return false;
        const character=characterMap[String(rawValue(x,'character_id')||'')];
        return !character || isPublicLinkedRecordVisible(character,'character');
    });};
    if(originalFunctions.fruits) window.getFilteredFruits=function(){
        const auditMode = spoilerAuditMode || (typeof window.__wikiSpoilerAuditMode === 'function' && window.__wikiSpoilerAuditMode() === true);
        return originalFunctions.fruits().filter(x=>auditMode || !isRecordSpoilerActive(x,'fruit'));
    };
    if(originalFunctions.useful) window.getFilteredUsefulArticles=function(){return originalFunctions.useful().filter(x=>!isRecordSpoilerActive(x,'useful'));};
    function withVisibleStories(fn){const hidden=storyArcs.filter(x=>isRecordSpoilerActive(x,'story'));if(!hidden.length)return fn();const saved=storyArcs.slice();replaceArray(storyArcs,storyArcs.filter(x=>!isRecordSpoilerActive(x,'story')));try{return fn();}finally{replaceArray(storyArcs,saved);}}
    if(originalFunctions.storySearch) window.applyStorySearch=function(){if(window.__wkCatalogLazy1276?.("story","applyStorySearch"))return;return withVisibleStories(()=>originalFunctions.storySearch());};
    if(originalFunctions.globalSearch) window.renderGlobalSearchResults=function(q,target){
        return originalFunctions.globalSearch(q,target,(record,type)=>!isRecordSpoilerActive(record,type));
    };
    function guardOpen(type,fn){if(!fn)return;return function(id,...args){const obj=wikiArticleTarget1205(allRecords(type),id);if(!obj){alert('Статья не найдена или её ID неоднозначен.');return;}if(!isPublicLinkedRecordVisible(obj,type)){alert('Эта статья пока скрыта как спойлер. Проверь текущий прогресс в разделе «Спойлеры».');return;}return fn.call(this,obj.id,...args);};}
    if(originalFunctions.openCharacter) window.openCharacterArticle=guardOpen('character',originalFunctions.openCharacter);
    if(originalFunctions.openStory) window.openStoryArticle=guardOpen('story',originalFunctions.openStory);
    if(originalFunctions.openFruit) window.openFruitArticle=guardOpen('fruit',originalFunctions.openFruit);
    if(originalFunctions.openUseful) window.openUsefulArticle=guardOpen('useful',originalFunctions.openUseful);
    function withVisibleCollection(type,fn){
        const arr=allRecords(type),saved=arr.slice();
        const map=type==='character'?characterMap:type==='fruit'?fruitMap:type==='useful'?usefulArticleMap:null;
        const publicRows=new Set(wikiUniqueArticleRows1205(saved).filter(x=>!isRecordSpoilerActive(x,type)));
        const hidden=saved.filter(x=>!publicRows.has(x));
        const removed=[];
        if(map) hidden.forEach(x=>{const id=String(rawValue(x,'id'));if(Object.prototype.hasOwnProperty.call(map,id)){removed.push([id,map[id]]);delete map[id];}});
        replaceArray(arr,saved.filter(x=>publicRows.has(x)));
        try{return fn();}finally{replaceArray(arr,saved);if(map)removed.forEach(([id,obj])=>map[id]=obj);}
    }
    if(originalFunctions.favorites) window.renderFavoritesList=function(){return originalFunctions.favorites();};
    if(originalFunctions.recent) window.renderRecentVisits=function(){return originalFunctions.recent();};
    if(typeof window.renderRelated==='function'){
        const originalRenderRelated=window.renderRelated;
        window.renderRelated=function(...args){return types.reduceRight((next,t)=>()=>withVisibleCollection(t,next),()=>originalRenderRelated.apply(this,args))();};
    }

    /* Build the editor button and modal on startup; otherwise there is no way to open it. */
    try{buildModal();}catch(e){console.error('Wiki editor initialization failed:',e);}
    /* Keep newly-created records masked by field-level spoiler flags. */
    const baseBoot=window.bootWiki20;
    /* Existing boot already ran; repaint from restored/edited data. */
    try{refreshWiki();}catch(e){console.warn('Wiki editor initial refresh:',e);}
    window.openWikiEditor=openManager;window.__wikiEditRecord=function(type,id){if(!collections[type])return openManager();openManager(type);if(typeof window.__wikiCanEdit==="function"&&!window.__wikiCanEdit())return;editingId=String(id);managerQuery="";try{const se=document.getElementById("wikiEditorSearch");if(se)se.value="";}catch(e){}renderManager();setTimeout(()=>{const row=document.querySelector("#wikiEditorList .wiki-editor-record.active");if(row)row.scrollIntoView({block:"center"});},60);};window.__wikiSetSpoilerProgress=function(p){spoilerProgress=normalizeSpoilerProgress(p||{});try{window.__wikiSpoilerMemoClear&&window.__wikiSpoilerMemoClear();}catch(_e){}try{window.__wikiSpoilerProgress={chapter:spoilerProgress.chapter,episode:spoilerProgress.episode};}catch(e){}try{localStorage.setItem(SPOILER_PROGRESS_KEY,JSON.stringify(spoilerProgress));hasLocalSpoilerProgress=true;}catch(e){}try{refreshWiki();}catch(e){}try{window.dispatchEvent(new CustomEvent("wiki:spoiler-progress-restored",{detail:{chapter:spoilerProgress.chapter,episode:spoilerProgress.episode}}));}catch(e){}return {chapter:spoilerProgress.chapter,episode:spoilerProgress.episode};};window.__wikiRefresh=function(){try{refreshWiki();}catch(e){}};
    window.closeWikiEditor=closeManager;
})();


/* Independent resource revision; set only after the module executes. */
window.__wkEncyclopediaBuild = "1781";
