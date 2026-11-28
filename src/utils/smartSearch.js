import { carMatchesYear } from './vinDecoder';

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
    // 1) Проверка года выпуска (4 цифры в диапазоне 1950–2035)
    if (/^(19[5-9]\d|20[0-3]\d)$/.test(token)) {
      const yearNum = parseInt(token, 10);
      if (!carMatchesYear(car.years, yearNum) && !(car.years || '').includes(token)) {
        return 0;
      }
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

    if (!tokenMatched) return 0;
    totalScore += tokenBest;
  }

  return totalScore;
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
    passenger = cleanFront;
  }

  const rear = rearSeg
    ? rearSeg.replace(/^Задний:\s*/i, '').replace(/^Задняя:\s*/i, '').trim()
    : '';

  return { driver, passenger, rear, mount };
}
