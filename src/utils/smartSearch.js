import { carMatchesYear, parseYearRange } from './vinDecoder';

/**
 * Разговорные и народные названия моделей/марок для максимально простого поиска.
 * Ключи: токен, который может ввести обычный водитель (в нижнем регистре).
 * Значения: массив поисковых фрагментов, которым соответствует этот токен.
 */
const COLLOQUIAL_ALIASES = {
  // УАЗ
  'буханка': ['буханка', 'сгр', '452', '2206', '3909', '3741'],
  'буханки': ['буханка', 'сгр', '452', '2206', '3909', '3741'],
  'таблетка': ['буханка', 'сгр', '452', '2206', '3909', '3741'],
  'санитарка': ['буханка', 'сгр', '452', '2206', '3909', '3741'],
  'уазик': ['уаз'],
  'бобик': ['уаз-469', '31512', '31514', 'хантер'],
  'козел': ['уаз-469', '31512', '31514', 'хантер'],
  'козёл': ['уаз-469', '31512', '31514', 'хантер'],
  'козлик': ['уаз-469', '31512', '31514', 'хантер'],
  'хантер': ['хантер', '315195'],
  'патрик': ['патриот', '3163'],
  'патриот': ['патриот', '3163'],
  'симбир': ['симбир', '3160', '3162'],
  'профи': ['профи', '2360'],
  // ВАЗ / LADA
  'жигули': ['жигули', 'классика', '2101', '2102', '2103', '2104', '2105', '2106', '2107'],
  'классика': ['классика', 'жигули', '2101', '2102', '2103', '2104', '2105', '2106', '2107'],
  'копейка': ['2101'],
  'двойка': ['2102'],
  'тройка': ['2103'],
  'четверка': ['2104'],
  'четвёрка': ['2104'],
  'пятерка': ['2105'],
  'пятёрка': ['2105'],
  'шестерка': ['2106'],
  'шестёрка': ['2106'],
  'шоха': ['2106'],
  'семерка': ['2107'],
  'семёрка': ['2107'],
  'восьмерка': ['2108'],
  'восьмёрка': ['2108'],
  'девятка': ['2109'],
  'девяносто': ['21099'],
  'десятка': ['2110'],
  'одиннадцатая': ['2111'],
  'двенадцатая': ['2112'],
  'двенашка': ['2112'],
  'тринашка': ['2113'],
  'четырка': ['2114'],
  'четырнадцатая': ['2114'],
  'пятнашка': ['2115'],
  'самара': ['samara', 'самара', '2108', '2109', '2113', '2114', '2115'],
  'шнива': ['chevrolet niva', 'niva travel', '2123', 'шевроле нива'],
  'шевинива': ['chevrolet niva', '2123', 'шевроле нива'],
  'нива': ['niva', 'нива', '2121', '2123'],
  'веста': ['vesta'],
  'гранта': ['granta'],
  'калина': ['kalina'],
  'приора': ['priora'],
  'ларгус': ['largus'],
  'искра': ['iskra'],
  'ока': ['ока', '1111'],
  'надежда': ['надежда', '2120'],
  'аура': ['aura'],
  'азимут': ['azimut'],
  // ГАЗ / Москвич / ИЖ / ЗАЗ
  'волга': ['волга', 'volga'],
  'газель': ['газель'],
  'соболь': ['соболь'],
  'баргузин': ['баргузин', 'соболь'],
  'валдай': ['валдай'],
  'москвич': ['москвич'],
  'святогор': ['святогор', '2141'],
  'ода': ['ода', '2126'],
  'каблучок': ['2715', 'каблучок'],
  'каблук': ['2715', 'каблучок', 'вис-2349'],
  'таврия': ['таврия', 'tavrija', '1102'],
  'славута': ['славута', 'slavuta', '1103'],
  'горбатый': ['965', 'горбатый'],
  'запорожец': ['запорожец', '965', '968'],
  'ланос': ['lanos'],
  'шанс': ['chance'],
  'сенс': ['sens'],
  // Марки: как их пишут в разговоре и с ошибками
  'фольксваген': ['volkswagen'],
  'фольцваген': ['volkswagen'],
  'вольксваген': ['volkswagen'],
  'фольсваген': ['volkswagen'],
  'тойота': ['toyota'],
  'хендай': ['hyundai'],
  'хёндай': ['hyundai'],
  'хундай': ['hyundai'],
  'киа': ['kia'],
  'шкода': ['skoda'],
  'рено': ['renault'],
  'ниссан': ['nissan'],
  'мицубиси': ['mitsubishi'],
  'митсубиси': ['mitsubishi'],
  'мазда': ['mazda'],
  'форд': ['ford'],
  'опель': ['opel'],
  'шевроле': ['chevrolet'],
  'бмв': ['bmw'],
  'мерседес': ['mercedes'],
  'мерс': ['mercedes'],
  'ауди': ['audi'],
  'хавейл': ['haval'],
  'хавал': ['haval'],
  'джили': ['geely'],
  'джилли': ['geely'],
  'чери': ['chery'],
  'лада': ['lada'],
  'ваз': ['lada'],

  // Популярные иномарки
  'солярис': ['solaris'],
  'соляра': ['solaris'],
  'рио': ['rio'],
  'крета': ['creta'],
  'сид': ['ceed'],
  'церато': ['cerato'],
  'спортейдж': ['sportage'],
  'соренто': ['sorento'],
  'туссан': ['tucson'],
  'санта': ['santa fe'],
  'акцент': ['accent'],
  'поло': ['polo'],
  'тигуан': ['tiguan'],
  'пассат': ['passat'],
  'джетта': ['jetta'],
  'гольф': ['golf'],
  'рапид': ['rapid'],
  'октавия': ['octavia'],
  'кодиак': ['kodiaq'],
  'карок': ['karoq'],
  'дастер': ['duster'],
  'логан': ['logan'],
  'сандеро': ['sandero'],
  'аркана': ['arkana'],
  'каптур': ['kaptur'],
  'камри': ['camry'],
  'королла': ['corolla'],
  'крузак': ['land cruiser'],
  'прадик': ['prado', 'land cruiser'],
  'рав4': ['rav4', 'rav 4'],
  'рав': ['rav4', 'rav 4'],
  'фокус': ['focus'],
  'джулион': ['jolion'],
  'ф7': ['f7'],
  'дарго': ['dargo'],
  'кулрей': ['coolray'],
  'атлас': ['atlas'],
  'монжаро': ['monjaro'],
  'тугелла': ['tugella'],
  'тигго': ['tiggo'],
  'арризо': ['arrizo'],
};

/**
 * Убирает дублирование марки и семейства в заголовке карточки / модального окна / баннера.
 */
export function formatCarTitle(car, { includeBrand = false } = {}) {
  if (!car) return '';
  const brand = (car.brand || '').trim();
  const family = (car.family || '').trim();
  const model = (car.model || '').trim();

  let title = model || family;

  // Если model не содержит family и они не дублируют друг друга, аккуратно соединяем
  if (family && model && !model.toLowerCase().includes(family.toLowerCase()) && !family.toLowerCase().includes(model.toLowerCase())) {
    // Например: family = "Lada Vesta", model = "Vesta NG..." -> проверяем без "Lada "
    const familyCore = family.replace(new RegExp(`^${brand}\\s+`, 'i'), '').trim();
    if (familyCore && !model.toLowerCase().includes(familyCore.toLowerCase())) {
      title = `${familyCore} — ${model}`;
    }
  }

  if (includeBrand && brand) {
    const startsWithBrand = title.toLowerCase().startsWith(brand.toLowerCase());
    if (!startsWithBrand) {
      return `${brand} ${title}`;
    }
  }

  return title;
}

/* ===== Нечёткий поиск: опечатки и чужая раскладка ===== */

const RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбю.';
const EN_KEYS = 'qwertyuiop[]asdfghjkl;\'zxcvbnm,./';

function flipLayout(token, from, to) {
  let out = '';
  for (const ch of token) {
    const low = ch.toLowerCase();
    const i = from.indexOf(low);
    if (i === -1) {
      out += ch;
      continue;
    }
    const mapped = to[i] || ch;
    out += ch === low ? mapped : mapped.toUpperCase();
  }
  return out;
}

/** Вариант набранного слова в другой раскладке: «dtncf» → «веста». */
export function layoutVariant(token) {
  if (!token) return '';
  const isLatin = /^[a-z0-9\s-]+$/i.test(token);
  return isLatin ? flipLayout(token, EN_KEYS, RU_KEYS) : flipLayout(token, RU_KEYS, EN_KEYS);
}

function editDistance(a, b, limit = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const prev = new Array(b.length + 1);
  const cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > limit) return limit + 1;
    for (let j = 0; j <= b.length; j += 1) prev[j] = cur[j];
  }
  return prev[b.length];
}

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/ё/g, 'е');
}

/**
 * Ищет слово в текстах с допуском на 1–2 опечатки или набранное
 * в русской раскладке вместо английской.
 */
function fuzzyTokenScore(token, texts) {
  const limit = token.length >= 8 ? 2 : token.length >= 5 ? 1 : 0;
  if (!limit) return 0;

  const variants = [token];
  const flipped = layoutVariant(token);
  if (flipped && flipped !== token) variants.push(flipped);

  let best = 0;
  for (const raw of texts) {
    const words = normalizeText(raw).split(/[^a-zа-я0-9.]+|\s+/).filter(Boolean);
    for (const v of variants) {
      for (const word of words) {
        if (word === v) return 3;
        // Короткие слова («в», «с», «л») давали ложные совпадения.
        if (word.length >= 4 && /^[а-я]{4,}$|^[a-z]{4,}$/.test(word)) {
          if (word.startsWith(v) || v.startsWith(word)) {
            best = Math.max(best, 2);
            continue;
          }
        }
        const dist = editDistance(word, v, limit);
        if (dist <= limit) best = Math.max(best, dist === 0 ? 3 : dist === 1 ? 2 : 1);
      }
    }
  }
  return best;
}

/**
 * Проверяет, подходит ли автомобиль под пользовательский запрос (поддерживает:
 * несколько слов в любом порядке, разговорные названия и год выпуска вроде "буханка 2010").
 * Возвращает числовой вес совпадения (0 = не подходит, > 0 = подходит).
 */
export function scoreCarMatch(car, rawQuery) {
  const q = (rawQuery || '').toLowerCase().trim();
  if (!q) return 1;

  const tokens = q.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) return 1;

  const brandL = (car.brand || '').toLowerCase();
  const familyL = (car.family || '').toLowerCase();
  const modelL = (car.model || '').toLowerCase();
  const engineL = (car.engine || '').toLowerCase();
  const partsL = `${car.oem || ''} ${car.ngk || ''} ${car.denso || ''} ${car.bosch || ''}`.toLowerCase();
  const fullText = `${brandL} ${familyL} ${modelL} ${engineL} ${(car.years || '').toLowerCase()} ${partsL} ${(car.timing || '').toLowerCase()} ${(car.belts || '').toLowerCase()} ${(car.wipers || '').toLowerCase()}`;

  // Если запрос целиком совпадает напрямую — максимальный приоритет
  let totalScore = 0;

  for (const token of tokens) {
    // 1) Год выпуска: «2010», «2010-2015», «2010–2015»
    const yearRange = token.match(/^(\d{4})\s*[-–—]\s*(\d{4})$/);
    if (yearRange) {
      const from = Number(yearRange[1]);
      const to = Number(yearRange[2]);
      const cardRange = parseYearRange(car.years);
      if (!cardRange) return 0;
      if (cardRange.end < from || cardRange.start > to) return 0;
      totalScore += 3;
      continue;
    }

    // 2) Одиночный год
    if (/^(19[5-9]\d|20[0-3]\d)$/.test(token)) {
      if (!carMatchesYear(car.years, Number(token))) return 0;
      totalScore += 3;
      continue;
    }

    // 2) Прямое вхождение (везде) или разговорные синонимы (только по марке/семейству/модели)
    const aliases = COLLOQUIAL_ALIASES[token] || [];
    const identityText = `${brandL} ${familyL} ${modelL}`;
    let tokenMatched = false;
    let tokenBest = 0;

    // Прямой токен ищем по всей карточке (включая ДВС и артикулы)
    if (brandL.startsWith(token) || modelL.startsWith(token) || familyL.startsWith(token)) {
      tokenMatched = true;
      tokenBest = 4;
    } else if (brandL.includes(token) || familyL.includes(token) || modelL.includes(token)) {
      tokenMatched = true;
      tokenBest = 3;
    } else if (engineL.includes(token)) {
      tokenMatched = true;
      tokenBest = 2;
    } else if (fullText.includes(token)) {
      tokenMatched = true;
      tokenBest = 1;
    }

    // Разговорные синонимы (например "буханка" -> "452", "2206") ищем только в названии авто
    for (const v of aliases) {
      if (identityText.includes(v)) {
        tokenMatched = true;
        tokenBest = Math.max(tokenBest, 3);
      }
    }

    // Опечатка в разговорном названии: «вества» → «веста» → vesta
    if (!tokenMatched && token.length >= 4) {
      const tokenNorm = normalizeText(token);
      const tokenFlipped = normalizeText(layoutVariant(token));
      for (const [key, vals] of Object.entries(COLLOQUIAL_ALIASES)) {
        if (key.length < 4 || Math.abs(key.length - token.length) > 1) continue;
        const keyNorm = normalizeText(key);
        const dist = Math.min(
          editDistance(tokenNorm, keyNorm, 1),
          tokenFlipped ? editDistance(tokenFlipped, keyNorm, 1) : 2
        );
        if (dist > 1) continue;
        if (vals.some((v) => identityText.includes(v))) {
          tokenMatched = true;
          tokenBest = 3;
          break;
        }
      }
    }

    // 3) Опечатки и чужая раскладка: только для слов от 4 букв
    if (!tokenMatched && token.length >= 4) {
      const fuzzy = fuzzyTokenScore(token, [brandL, familyL, modelL, engineL, `${car.timing || ''} ${car.belts || ''}`, partsL]);
      if (fuzzy > 0) {
        tokenMatched = true;
        tokenBest = fuzzy;
      }
    }

    if (!tokenMatched) return 0;
    totalScore += tokenBest;
  }

  return totalScore;
}

/**
 * Подсказки как в поисковике: топ-совпадения по весу, с учётом опечаток
 * и раскладки. Возвращает готовые объекты авто.
 */
export function getSearchSuggestions(cars, rawQuery, limit = 8) {
  const q = (rawQuery || '').trim();
  if (!Array.isArray(cars) || q.length < 2) return [];
  const scored = [];
  for (const car of cars) {
    const score = scoreCarMatch(car, q);
    if (score > 0) scored.push({ car, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.car);
}

/**
 * Точно определяет тип привода ГРМ, не путая "ремень и цепь ГРМ не применяются" с цепью.
 */
export function getTimingBadge(timingStr = '') {
  const t = timingStr.toLowerCase();
  if (t.includes('отсутств') || t.includes('электромобиль')) {
    return { type: 'none', label: 'Без ГРМ' };
  }
  if (t.includes('шестерн') && (t.includes('не применяются') || !t.includes('цепь грм'))) {
    return { type: 'gear', label: 'Шестерня ГРМ' };
  }
  if (t.includes('цепь') && !t.includes('цепь грм не применяется') && !t.includes('цепь не применяется')) {
    return { type: 'chain', label: 'Цепь ГРМ' };
  }
  if (t.includes('ремень') || t.includes('belt')) {
    return { type: 'belt', label: 'Ремень ГРМ' };
  }
  if (t.includes('уточн') || t.includes('по vin')) {
    return { type: 'unknown', label: 'ГРМ по VIN' };
  }
  return { type: 'belt', label: 'Ремень ГРМ' };
}

/**
 * Разбирает строку геометрии свечи в компактный список для вывода столбиком без обрезки.
 */
export function parseSparkThreadSpecs(threadStr = '') {
  if (!threadStr || threadStr === '—') return [];
  const lower = threadStr.toLowerCase();
  if (lower.includes('не используются') || lower.includes('накаливания')) {
    return [{ label: 'Тип', value: threadStr }];
  }

  const rows = [];
  const threadMatch = threadStr.match(/M\d+\s*[x×]\s*[\d.,]+/i);
  if (threadMatch) {
    rows.push({ label: 'Резьба', value: threadMatch[0].replace(/x/i, '×').replace(/\s+/g, '') });
  }

  const lenMatch = threadStr.match(/длина\s+([^,;]+)/i);
  if (lenMatch) {
    rows.push({ label: 'Длина', value: lenMatch[1].replace(/!/g, '').trim() });
  }

  const hexMatch = threadStr.match(/ключ\s+([^,;]+)/i);
  if (hexMatch) {
    rows.push({ label: 'Ключ', value: hexMatch[1].replace(/!/g, '').trim() });
  }

  const gapMatch = threadStr.match(/зазор\s+([^,;]+)/i);
  if (gapMatch) {
    rows.push({ label: 'Зазор', value: gapMatch[1].trim() });
  }

  if (rows.length === 0) {
    return [{ label: 'Параметры', value: threadStr }];
  }
  return rows;
}

/**
 * Разбирает строку дворников на Водительскую, Пассажирскую, Заднюю щётку и Крепление.
 */
export function parseWipersSpecs(wipersStr = '') {
  if (!wipersStr) {
    return { driver: '—', passenger: '—', rear: '', mount: 'Уточнять по авто' };
  }

  const segments = wipersStr.split('|').map((s) => s.trim()).filter(Boolean);
  const frontSeg = segments.find((s) => !/^задн/i.test(s)) || segments[0] || '';
  const rearSeg = segments.find((s) => /^задн/i.test(s)) || '';

  // Крепление: текст в скобках
  const mountMatch = frontSeg.match(/\(([^)]+)\)/);
  const mount = mountMatch ? mountMatch[1].trim() : 'Крючок / штатное';

  // Размеры передних щёток: "600 + 450 мм" или "350–400 мм"
  const cleanFront = frontSeg
    .replace(/^Передние:\s*/i, '')
    .replace(/\([^)]*\)/g, '')
    .trim();

  let driver = cleanFront;
  let passenger = '';

  const plusMatch = cleanFront.match(/(\d{3}(?:[–-]\d{3})?)\s*\+\s*(\d{3}(?:[–-]\d{3})?)\s*(мм)?/i);
  if (plusMatch) {
    const unit = plusMatch[3] || 'мм';
    driver = `${plusMatch[1]} ${unit}`;
    passenger = `${plusMatch[2]} ${unit}`;
  } else {
    driver = cleanFront;
    // Пассажирская щётка неизвестна: не дублируем водительскую.
    passenger = '';
  }

  const rear = rearSeg
    ? rearSeg.replace(/^Задний:\s*/i, '').replace(/^Задняя:\s*/i, '').trim()
    : '';

  return { driver, passenger, rear, mount };
}
