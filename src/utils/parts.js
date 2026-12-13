import { getTimingBadge, parseWipersSpecs } from './smartSearch';

/**
 * Каталог запчастей NV86: восемь направлений.
 * Каждая группа берёт данные из своей строки базы cars.json, чтобы карточка
 * показывала артикул, а не пустую заглушку.
 */
export const PART_GROUPS = [
  { id: 'plugs', label: 'Свечи', hint: 'Зажигание, холодный пуск', icon: 'flame', accent: 'amber' },
  { id: 'timing', label: 'ГРМ', hint: 'Ремень или цепь привода', icon: 'cog', accent: 'amber' },
  { id: 'belts', label: 'Ремни', hint: 'Навесные: генератор, кондиционер', icon: 'belt', accent: 'steel' },
  { id: 'rollers', label: 'Ролики', hint: 'Натяжные и обводные', icon: 'roller', accent: 'steel' },
  { id: 'coils', label: 'Катушки', hint: 'Индивидуальные катушки зажигания', icon: 'bolt', accent: 'frost' },
  { id: 'wires', label: 'Бронепровода', hint: 'Высоковольтные провода', icon: 'wire', accent: 'frost' },
  { id: 'wipers', label: 'Дворники', hint: 'Щётки и крепления', icon: 'wiper', accent: 'amber' },
  { id: 'kits', label: 'Комплекты', hint: 'Готовые наборы ТО', icon: 'kit', accent: 'frost' },
];

export const PART_GROUP_IDS = PART_GROUPS.map((g) => g.id);

const SEP = /\s*\|\s*/;

function firstChunk(text = '') {
  return String(text).split(SEP)[0].trim();
}

function restChunks(text = '') {
  return String(text).split(SEP).slice(1).join(' · ').trim();
}

/** Убирает пояснение в скобках, оставляя артикул. */
function cleanArticle(text = '') {
  return firstChunk(text)
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanOem(car) {
  return String(car.oem || '')
    .replace(/\[ВАЖНО:[^\]]*\]/g, '')
    .replace(/\s*\/\s*/g, ' / ')
    .trim();
}

/** «600 мм + 450 мм», «600 мм» — без хвоста, если вторая щётка неизвестна. */
function wipersLabel(wipers) {
  return [wipers.driver, wipers.passenger]
    .map((value) => String(value || '').trim())
    .filter((value) => value && value !== '—')
    .join(' + ');
}

/**
 * Описание одной группы запчастей для конкретного авто.
 * status: exact — артикул есть в базе; vin — позиция есть, артикул по VIN;
 * none — для этой машины не применяется.
 */
export function getPartInfo(car, groupId) {
  if (!car) return { id: groupId, status: 'none', title: '', primary: '', secondary: '', note: '' };
  const timingType = getTimingBadge(car.timing);
  const wipers = parseWipersSpecs(car.wipers);

  switch (groupId) {
    case 'plugs': {
      const ngk = cleanArticle(car.ngk);
      const denso = cleanArticle(car.denso);
      return {
        id: 'plugs',
        status: 'exact',
        title: 'Свечи зажигания',
        primary: ngk || '—',
        secondary: denso ? `Denso ${denso}` : '',
        note: car.thread || '',
        interval: car.intervalNormal || '',
        intervalWinter: car.intervalWinter || '',
        copy: ngk,
      };
    }
    case 'timing':
      return {
        id: 'timing',
        status: 'exact',
        title: `ГРМ · ${timingType.label}`,
        primary: firstChunk(car.timing) || '—',
        secondary: restChunks(car.timing) || '',
        note: timingType.type === 'chain' ? 'Цепь: интервал проверки по регламенту' : 'Ремень меняют комплектом с роликами',
        copy: firstChunk(car.timing),
      };
    case 'belts':
      return {
        id: 'belts',
        status: 'exact',
        title: 'Приводные ремни',
        primary: firstChunk(car.belts) || '—',
        secondary: restChunks(car.belts) || '',
        note: 'Проверять натяжение при каждой замене масла',
        copy: firstChunk(car.belts),
      };
    case 'rollers': {
      const chain = timingType.type === 'chain';
      return {
        id: 'rollers',
        status: chain ? 'none' : 'vin',
        title: 'Ролики ГРМ',
        primary: chain ? 'Ролики не применяются' : 'Натяжной + обводной ролик',
        secondary: chain ? 'Привод цепной' : 'В комплекте с ремнём ГРМ',
        note: chain ? 'Цепь идёт с башмаком и натяжителем' : 'Артикул уточняется по комплекту ремня',
      };
    }
    case 'coils':
      return {
        id: 'coils',
        status: 'vin',
        title: 'Катушки зажигания',
        primary: 'Индивидуальные катушки',
        secondary: car.engine || '',
        note: 'Артикул подбирается по VIN: у одной модели бывает несколько моторов',
      };
    case 'wires':
      return {
        id: 'wires',
        status: 'vin',
        title: 'Бронепровода',
        primary: 'Комплект высоковольтных проводов',
        secondary: car.engine || '',
        note: 'На части моторов вместо проводов стоят индивидуальные катушки — проверьте по VIN',
      };
    case 'wipers':
      return {
        id: 'wipers',
        status: 'exact',
        title: 'Щётки стеклоочистителя',
        primary: wipers.driver && wipers.driver !== '—' ? wipersLabel(wipers) : '—',
        secondary: wipers.rear ? `Задняя: ${wipers.rear}` : '',
        note: wipers.mount ? `Крепление: ${wipers.mount}` : '',
        copy: wipers.driver && wipers.driver !== '—' ? [wipers.driver, wipers.passenger].filter(Boolean).join(' / ') : '',
      };
    case 'kits': {
      const kits = getKits(car);
      return {
        id: 'kits',
        status: 'exact',
        title: 'Комплекты ТО',
        primary: `${kits.length} набора`,
        secondary: kits.map((k) => k.title).join(' · '),
        note: 'Собраны из позиций этой карточки',
        kits,
      };
    }
    default:
      return { id: groupId, status: 'none', title: '', primary: '', secondary: '', note: '' };
  }
}

/** Готовые наборы: то, что меняют вместе. */
export function getKits(car) {
  if (!car) return [];
  const ngk = cleanArticle(car.ngk);
  const timing = firstChunk(car.timing);
  const belts = firstChunk(car.belts);
  const wipers = parseWipersSpecs(car.wipers);
  const chain = getTimingBadge(car.timing).type === 'chain';
  const kits = [];

  kits.push({
    id: 'to1',
    title: 'ТО-1: свечи + дворники',
    items: [
      ngk ? `Свечи NGK ${ngk}` : 'Свечи по OEM',
      wipers.driver && wipers.driver !== '—' ? `Щётки ${wipersLabel(wipers)}` : 'Щётки по OEM',
    ],
    note: 'Базовый набор на сезон',
    status: ngk ? 'exact' : 'vin',
  });

  kits.push(
    chain
      ? {
          id: 'chain',
          title: 'Комплект цепи ГРМ',
          items: [timing || 'Цепь ГРМ', 'Натяжитель', 'Башмак'],
          note: 'Состав уточняется по VIN',
          status: 'vin',
        }
      : {
          id: 'grm',
          title: 'Комплект ГРМ',
          items: [timing || 'Ремень ГРМ', 'Натяжной ролик', 'Обводной ролик'],
          note: 'Ролики и помпа — по VIN',
          status: 'vin',
        }
  );

  kits.push({
    id: 'winter',
    title: 'Зимний комплект −40 °C',
    items: [
      ngk ? `Свечи NGK ${ngk}` : 'Свечи по OEM',
      belts ? `Ремень ${belts}` : 'Приводной ремень',
      'Щётки с зимним креплением',
    ],
    note: 'Интервалы замены сокращены вдвое',
    status: 'vin',
  });

  return kits;
}

/** Сколько групп реально закрыто по этой машине. */
export function countCarParts(car) {
  return PART_GROUPS.filter((g) => getPartInfo(car, g.id).status !== 'none').length;
}

/** Сколько машин в каталоге закрывают направление. */
export function countCarsForGroup(cars, groupId) {
  if (!Array.isArray(cars)) return 0;
  return cars.reduce((acc, car) => (getPartInfo(car, groupId).status !== 'none' ? acc + 1 : acc), 0);
}

/** Текст для буфера обмена по одной группе. */
export function partCopyText(car, groupId) {
  const info = getPartInfo(car, groupId);
  if (!info || info.status === 'none') return '';
  return [info.title, info.primary, info.secondary, info.note].filter(Boolean).join('\n');
}

export { cleanOem };
