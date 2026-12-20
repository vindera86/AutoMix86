/**
 * Сопоставление расшифрованного VIN с карточками каталога.
 *
 * Раньше карточки сужались «мягко»: подстрока находилась где угодно, а при
 * первом же совпадении список обрезался. Из-за этого в выдачу попадали чужие
 * модели (например, для платформы VAG «1K» — и Golf, и Jetta), а короткие коды
 * вроде «AD» или «61» цеплялись за середину слова.
 *
 * Здесь каждый кандидат получает баллы, и в результат попадают только лучшие.
 * Токены сравниваются по границам (8P, 1K1, J10), поэтому случайных попаданий
 * внутри слов больше нет.
 */

import { carMatchesYear, parseYearRange } from './vinDecoder';

const escapeRe = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Совпадение токена по границе слова/кода: «(8P)», «1K1 / 5K1», «J10». */
export function tokenHit(text, token) {
  const t = String(token || '').toLowerCase().trim();
  if (!t || !text) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRe(t)}([^a-z0-9]|$)`);
  if (re.test(text)) return true;
  // Длинные коды (4+ символа) в каталоге иногда склеены с соседним кодом.
  return t.length >= 4 && text.includes(t);
}

export function carMatchText(car) {
  return `${car.family || ''} ${car.model || ''}`.toLowerCase();
}

function litresOf(displacement) {
  const text = String(displacement || '').replace(',', '.');
  const match = text.match(/\d(?:\.\d)?/);
  return match ? match[0] : '';
}

/**
 * @returns {{ list: Array, confidence: 'exact'|'model'|'brand'|'none',
 *             models: string[], alternatives: string[] }}
 */
export function matchVinCars(cars, vinInfo) {
  if (!vinInfo) return { list: [], confidence: 'none', models: [], alternatives: [] };
  const brandCars = cars.filter((car) => vinInfo.brands.includes(car.brand));
  if (brandCars.length === 0) {
    return { list: [], confidence: 'none', models: [], alternatives: [] };
  }

  const tokens = (vinInfo.genTokens || []).map((t) => String(t).toLowerCase()).filter(Boolean);
  const hints = (
    vinInfo.modelHints && vinInfo.modelHints.length
      ? vinInfo.modelHints
      : vinInfo.modelHint
        ? [vinInfo.modelHint]
        : []
  )
    .map((t) => String(t).toLowerCase())
    .filter(Boolean);
  const primaryHint = hints[0] || '';

  const years = vinInfo.yearCandidates && vinInfo.yearCandidates.length
    ? vinInfo.yearCandidates
    : vinInfo.year
      ? [vinInfo.year]
      : [];
  const frameRange = vinInfo.frameYears && vinInfo.frameYears.length === 2 ? vinInfo.frameYears : null;
  const litres = litresOf(vinInfo.displacement);

  const scored = brandCars.map((car) => {
    const text = carMatchText(car);
    const engineText = `${car.engine || ''} ${car.model || ''}`.toLowerCase();

    let tokenHits = 0;
    for (const token of tokens) {
      if (tokenHit(text, token)) tokenHits += 1;
    }
    // Основная подсказка модели весит больше дополнительной: для платформы
    // «1K» Golf — основная модель, Jetta — возможная.
    let hintScore = 0;
    if (primaryHint && tokenHit(text, primaryHint)) hintScore = 5;
    else if (hints.some((h) => tokenHit(text, h))) hintScore = 4;

    const yearHit = years.length > 0 && years.some((year) => carMatchesYear(car.years, year));
    let frameYearHit = false;
    if (frameRange) {
      const range = parseYearRange(car.years);
      if (range) frameYearHit = range.start <= frameRange[1] && range.end >= frameRange[0];
    }
    const dispHit = Boolean(litres) && engineText.includes(litres);

    const score =
      tokenHits * 4 +
      hintScore +
      (yearHit || frameYearHit ? 3 : 0) +
      (dispHit ? 1 : 0);

    return { car, score, tokenHits, hintScore, yearHit, frameYearHit, dispHit };
  });

  // Год — жёсткий фильтр только если по нему вообще есть попадания.
  let pool = scored;
  if (years.length > 0 || frameRange) {
    const byYear = scored.filter((s) => s.yearHit || s.frameYearHit);
    if (byYear.length > 0) pool = byYear;
  }

  const best = Math.max(...pool.map((s) => s.score));
  let finalPool = best >= 4 ? pool.filter((s) => s.score === best) : pool;

  // Объём двигателя — решающий довод, когда моделей несколько.
  if (finalPool.length > 1 && litres) {
    const byDisp = finalPool.filter((s) => s.dispHit);
    if (byDisp.length > 0) finalPool = byDisp;
  }

  const list = finalPool.map((s) => s.car);
  const models = [...new Set(list.map((c) => c.family || c.model))].slice(0, 8);

  // Модели, которые почти догнали лидера (например, Golf и Jetta на платформе
  // 1K), показываем подсказкой, чтобы пользователь мог уточнить вручную.
  const alternatives =
    best >= 4
      ? [...new Set(
          pool
            .filter((s) => s.score < best && s.score >= best - 2)
            .map((s) => s.car.family || s.car.model)
        )]
          .filter((name) => !models.includes(name))
          .slice(0, 4)
      : [];

  const confidence = best >= 9 ? 'exact' : best >= 4 ? 'model' : 'brand';
  return { list, confidence, models, alternatives };
}
