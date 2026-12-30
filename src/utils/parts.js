import { getLadaParts } from '../data/ladaParts';
import { getTimingBadge, parseWipersSpecs } from './smartSearch';
import { splitTopLevel, stripParens } from './plugText';

/**
 * Каталог запчастей NV86: девять направлений.
 * Каждая группа берёт данные из своей строки базы cars.json, чтобы карточка
 * показывала артикул, а не пустую заглушку.
 */
export const PART_GROUPS = [
  { id: 'plugs', label: 'Свечи', hint: 'Зажигание, холодный пуск', icon: 'flame', accent: 'amber' },
  { id: 'timing', label: 'ГРМ', hint: 'Ремень или цепь привода', icon: 'cog', accent: 'amber' },
  { id: 'belts', label: 'Ремни', hint: 'ГРМ и навесные: генератор, кондиционер', icon: 'belt', accent: 'steel' },
  { id: 'rollers', label: 'Ролики', hint: 'Натяжные и обводные', icon: 'roller', accent: 'steel' },
  { id: 'coils', label: 'Катушки', hint: 'Индивидуальные катушки зажигания', icon: 'bolt', accent: 'frost' },
  { id: 'wires', label: 'Бронепровода', hint: 'Высоковольтные провода', icon: 'wire', accent: 'frost' },
  { id: 'modules', label: 'Модули', hint: 'Модули зажигания', icon: 'bolt', accent: 'frost' },
  { id: 'wipers', label: 'Дворники', hint: 'Щётки и крепления', icon: 'wiper', accent: 'amber' },
  { id: 'kits', label: 'Комплекты', hint: 'Готовые наборы ТО', icon: 'kit', accent: 'frost' },
];

export const PART_GROUP_IDS = PART_GROUPS.map((g) => g.id);

function firstChunk(text = '') {
  return splitTopLevel(String(text), '|')[0] || '';
}

function restChunks(text = '') {
  return splitTopLevel(String(text), '|').slice(1).join(' · ').trim();
}

/** Убирает пояснение в скобках, оставляя артикул. */
function cleanArticle(text = '') {
  return stripParens(firstChunk(text));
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
  const lada = getLadaParts(car);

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
        note:
          timingType.type === 'chain'
            ? 'Цепь: интервал проверки по регламенту'
            : timingType.type === 'unknown'
              ? 'Тип привода (ремень или цепь) уточняется по VIN'
              : 'Ремень меняют комплектом с роликами',
        copy: firstChunk(car.timing),
      };
    case 'belts': {
      const chain = timingType.type === 'chain';
      const unknownTiming = timingType.type === 'unknown';
      const timingBelt = chain
        ? 'Ремень ГРМ не применяется (цепь)'
        : unknownTiming
          ? 'Привод ГРМ — уточнять по VIN'
          : firstChunk(car.timing) || '—';
      const timingRest = chain ? 'Привод цепной' : restChunks(car.timing);
      const accessory = firstChunk(car.belts) || '—';
      const accessoryRest = restChunks(car.belts);
      return {
        id: 'belts',
        status: 'exact',
        title: 'Ремни · ГРМ и навесные',
        primary: timingBelt,
        secondary: [timingRest, accessory, accessoryRest].filter(Boolean).join(' · '),
        note: 'Ремень ГРМ меняют вместе с роликами; навесные проверяйте при каждой замене масла.',
        copy: [timingBelt, accessory].filter(Boolean).join(' / '),
      };
    }
    case 'rollers': {
      const chain = timingType.type === 'chain';
      if (timingType.type === 'unknown') {
        return {
          id: 'rollers',
          status: 'vin',
          title: 'Ролики ГРМ',
          primary: 'Комплект роликов — по VIN',
          secondary: 'Зависит от типа привода (ремень или цепь)',
          note: 'Сначала уточните по VIN, ремень или цепь установлены.',
          accessoryPrimary: 'Натяжной ролик приводного ремня',
          accessorySecondary: '',
          accessoryNote: 'Подбирается по артикулу ремня. При свисте на холодную проверьте первым.',
          accessoryStatus: 'vin',
        };
      }
      if (lada?.rollers) {
        return {
          id: 'rollers',
          title: 'Ролики ГРМ и навесного',
          ...lada.rollers,
          accessoryPrimary: lada.accessoryRoller?.primary || '',
          accessorySecondary: lada.accessoryRoller?.secondary || '',
          accessoryNote: lada.accessoryRoller?.note || '',
          accessoryStatus: lada.accessoryRoller?.status || 'vin',
        };
      }
      return {
        id: 'rollers',
        status: chain ? 'none' : 'vin',
        title: 'Ролики ГРМ',
        primary: chain ? 'Ролики не применяются' : 'Натяжной + обводной ролик',
        secondary: chain ? 'Привод цепной' : 'В комплекте с ремнём ГРМ',
        note: chain ? 'Цепь идёт с башмаком и натяжителем' : 'Артикул уточняется по комплекту ремня',
        accessoryPrimary: 'Натяжной ролик приводного ремня',
        accessorySecondary: '',
        accessoryNote: 'Подбирается по артикулу ремня. При свисте на холодную проверьте первым.',
        accessoryStatus: 'vin',
      };
    }
    case 'coils':
      if (lada?.coils) {
        return { id: 'coils', title: 'Катушки зажигания', ...lada.coils };
      }
      return {
        id: 'coils',
        status: 'vin',
        title: 'Катушки зажигания',
        primary: 'Индивидуальные катушки',
        secondary: car.engine || '',
        note: 'Артикул подбирается по VIN: у одной модели бывает несколько моторов',
      };
    case 'wires':
      if (lada?.wires) {
        return { id: 'wires', title: 'Бронепровода', ...lada.wires };
      }
      return {
        id: 'wires',
        status: 'vin',
        title: 'Бронепровода',
        primary: 'Комплект высоковольтных проводов',
        secondary: car.engine || '',
        note: 'На части моторов вместо проводов стоят индивидуальные катушки — проверьте по VIN',
      };
    case 'modules':
      if (lada?.modules) {
        return { id: 'modules', title: 'Модули зажигания', ...lada.modules };
      }
      return {
        id: 'modules',
        status: 'vin',
        title: 'Модули зажигания',
        primary: 'Модуль зажигания',
        secondary: car.engine || '',
        note: 'Тип системы зажигания зависит от двигателя — уточните по VIN',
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
        primary: `${kits.length} ${kits.length === 1 ? 'набор' : kits.length < 5 ? 'набора' : 'наборов'}`,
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
  const rollers = getPartInfo(car, 'rollers');
  const coils = getPartInfo(car, 'coils');
  const wires = getPartInfo(car, 'wires');
  const modules = getPartInfo(car, 'modules');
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
    getTimingBadge(car.timing).type === 'unknown'
      ? {
          id: 'grm',
          title: 'Комплект ГРМ — уточнить тип',
          items: [timing || 'Привод ГРМ', 'Ролики / натяжитель по VIN'],
          note: 'Проверьте по VIN: ремень или цепь.',
          status: 'vin',
        }
      : chain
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
            items: [timing || 'Ремень ГРМ', rollers.primary, rollers.secondary].filter(Boolean),
            note: 'Ролики и помпа меняются вместе с ремнём.',
            status: rollers.status === 'exact' ? 'exact' : 'vin',
          }
  );

  const ignitionParts = [coils, wires, modules]
    .filter((part) => part.status === 'exact')
    .map((part) => `${part.title}: ${part.primary}`);
  if (ignitionParts.length > 0) {
    kits.push({
      id: 'ignition',
      title: 'Комплект зажигания',
      items: ignitionParts,
      note: 'Катушки, провода или модуль — по типу системы зажигания.',
      status: 'exact',
    });
  }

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
