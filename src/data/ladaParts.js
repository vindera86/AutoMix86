/**
 * Расходники LADA/ВАЗ по семействам двигателей.
 *
 * База cars.json хранит общие данные по автомобилю (свечи, ГРМ, навесные
 * ремни, дворники). Здесь собраны узлы, которые зависят от мотора:
 * ролики ГРМ, катушки, бронепровода и модули зажигания.
 *
 * Артикулы — заводские/OEM-ориентиры. Там, где у одной модели встречаются
 * разные комплектации, статус остаётся `vin`: позиция и тип узла известны,
 * но точный номер нужно сверить по VIN.
 */

const exact = (primary, secondary = '', note = '', copy = '') => ({
  status: 'exact',
  primary,
  secondary,
  note,
  copy: copy || primary,
});

const vin = (primary, secondary = '', note = '', copy = '') => ({
  status: 'vin',
  primary,
  secondary,
  note,
  copy: copy || primary,
});

const none = (primary, secondary = '', note = '', copy = '') => ({
  status: 'none',
  primary,
  secondary,
  note,
  copy: copy || primary,
});

const chainRollers = () =>
  none(
    'Ролики ГРМ не применяются',
    'Цепной привод',
    'Цепь идёт с башмаком и гидронатяжителем; роликов ремня нет.'
  );

const noAccessoryRoller = () =>
  none(
    'Отдельного ролика нет',
    'Натяжение регулируется генератором',
    'Проверяйте натяжение ремня при каждой замене масла.'
  );

const noCoils = (secondary = 'Стоит модуль зажигания') =>
  none('Индивидуальные катушки не применяются', secondary, 'Зажигание обслуживается модулем и проводами.');

const noWires = () =>
  none(
    'Бронепровода не применяются',
    'Индивидуальные катушки на свечах',
    'Высоковольтных проводов в такой схеме нет.'
  );

const noModule = () =>
  none(
    'Модуль зажигания не применяется',
    'Индивидуальные катушки',
    'Каждая свеча обслуживается своей катушкой.'
  );

const RULES = [
  {
    id: 'niva-11184',
    test: /11184/i,
    rollers: exact(
      'Натяжной 21116-1006238-01',
      'Обводной не предусмотрен',
      'Ремень 11182-1006040-00, 113 зуб. × 17 мм.'
    ),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Один или два ремня в зависимости от компрессора'),
    coils: noCoils(),
    wires: exact('2111-3707080-10', 'Комплект высоковольтных проводов, 4 шт.'),
    modules: exact('2111-3705010', 'Модуль зажигания 8V'),
  },
  {
    id: 'niva-injector',
    test: /21214|2123|2130-20|21310|21314|Niva Travel|Нива Тревел/i,
    exclude: /карбюратор/i,
    rollers: chainRollers(),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Зависит от расположения генератора и наличия кондиционера'),
    coils: noCoils(),
    wires: exact('21214-3707080-10', 'Комплект проводов, 4 шт.'),
    modules: exact('2112-3705010-01', 'Модуль зажигания'),
  },
  {
    id: 'niva-carb',
    test: /2121|21213|2131|21211|21219|Надежда/i,
    rollers: chainRollers(),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils('Классическая система с распределителем'),
    wires: exact('2101-3707080', 'Комплект проводов, 4 шт.'),
    modules: none('Модуль зажигания не применяется', 'Распределитель + катушка'),
  },
  {
    id: 'oka-tj',
    test: /TJ376QE|11116/i,
    rollers: vin('Натяжной ролик — по VIN', 'Ремень ГРМ 11116-1006040'),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Ремень генератора 11116-3701720'),
    coils: noCoils('Распределитель зажигания'),
    wires: vin('11116-3707080', 'Комплект проводов, 3 шт.'),
    modules: none('Модуль зажигания не применяется', 'Распределитель + катушка'),
  },
  {
    id: 'oka-vaz',
    test: /1111\b|11113/,
    rollers: none('Отдельного ролика нет', 'Натяжение регулируется насосом'),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils('Классическая система с распределителем'),
    wires: exact('1111-3707080', 'Комплект проводов, 2 шт.'),
    modules: none('Модуль зажигания не применяется', 'Распределитель + катушка'),
  },
  {
    id: 'classic-injector',
    test: /21041|21067/,
    rollers: chainRollers(),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils(),
    wires: exact('2111-3707080-10', 'Комплект проводов, 4 шт.'),
    modules: exact('2111-3705010', 'Модуль зажигания'),
  },
  {
    id: 'classic-carb',
    test: /2101|2102|2103|2104|2105|21053|2106|2107/,
    rollers: chainRollers(),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils('Классическая система с распределителем'),
    wires: exact('2101-3707080', 'Комплект проводов, 4 шт.'),
    modules: none('Модуль зажигания не применяется', 'Распределитель + катушка'),
  },
  {
    id: 'samara-carb',
    test: /2108|21083/,
    rollers: exact('Натяжной 2108-1006238', 'Обводной не предусмотрен', 'Ремень ГРМ 2108-1006040, 111 зуб. × 19 мм.'),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils('Классическая система с распределителем'),
    wires: exact('2108-3707080', 'Комплект проводов, 4 шт.'),
    modules: none('Модуль зажигания не применяется', 'Распределитель + катушка'),
  },
  {
    id: 'samara-injector',
    test: /21114|2111\b/,
    rollers: exact('Натяжной 2110-1006238', 'Обводной не предусмотрен', 'Ремень ГРМ 2108-1006040, 111 зуб. × 19 мм.'),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils(),
    wires: exact('2111-3707080-10', 'Комплект проводов, 4 шт.'),
    modules: exact('2111-3705010', 'Модуль зажигания 8V'),
  },
  {
    id: 'vaz-110-16v',
    test: /2112\b|21124/,
    rollers: exact(
      'Натяжной 2112-1006238 · обводной 2112-1006135',
      'Ремень 2112-1006040, 136 зуб. × 25,4 мм',
      'Меняются вместе с ремнём и помпой.'
    ),
    accessoryRoller: noAccessoryRoller(),
    coils: exact('2112-3705010-10/-12', '4 индивидуальные катушки', 'Свечи с индивидуальными катушками, проводов нет.'),
    wires: noWires(),
    modules: noModule(),
  },
  {
    id: 'vaz-16v',
    test: /21126|21127|21129|21179|11194/,
    rollers: exact(
      'Натяжной 21126-1006238 · обводной 21126-1006135',
      'Ремень 21126-1006040, 137 зуб. × 22 мм',
      'Для 21179/21129 комплект тот же; сверяйте ремень по году.'
    ),
    accessoryRoller: noAccessoryRoller(),
    coils: exact('2112-3705010-10/-12', '4 индивидуальные катушки', 'Провода не применяются.'),
    wires: noWires(),
    modules: noModule(),
  },
  {
    id: 'vaz-8v-11182',
    test: /11182/,
    rollers: exact(
      'Натяжной 21116-1006238-01',
      'Обводной не предусмотрен',
      'Ремень 11182-1006040-00, 113 зуб. × 17 мм (усиленный).'
    ),
    accessoryRoller: noAccessoryRoller(),
    coils: vin('Модуль 2111-3705010 или индивидуальные катушки', 'Зависит от года и комплектации'),
    wires: vin('2111-3707080-10 или без проводов', 'Сверяйте по типу катушек'),
    modules: exact('2111-3705010', 'Модуль зажигания 8V'),
  },
  {
    id: 'vaz-8v',
    test: /11183|11186|11189/,
    rollers: exact(
      'Натяжной 21116-1006238-01',
      'Обводной не предусмотрен',
      'Ремень 21116-1006040 / 11186-1006040, 113 зуб. × 17 мм.'
    ),
    accessoryRoller: noAccessoryRoller(),
    coils: noCoils(),
    wires: exact('2111-3707080-10', 'Комплект проводов, 4 шт.'),
    modules: exact('2111-3705010', 'Модуль зажигания 8V'),
  },
  {
    id: 'renault-k4m',
    test: /K4M/i,
    rollers: exact(
      'Натяжной 8200788428 · обводной 8200788429',
      'Комплект 7701477028',
      'Ремень 8200542739 / 130C17529R, 132 зуб. × 27 мм.'
    ),
    accessoryRoller: vin('Натяжной ролик навесного — по VIN', 'Зависит от наличия кондиционера и ГУР'),
    coils: exact('8200765882', '4 индивидуальные катушки', 'Провода не применяются.'),
    wires: noWires(),
    modules: noModule(),
  },
  {
    id: 'renault-k7m',
    test: /K7M/i,
    rollers: vin(
      'Натяжной 7700102090 · обводной 7700102091',
      'Комплект 7701477017',
      'Ремень 7700273277 / 8200537021, 96 зуб. × 17 мм.'
    ),
    accessoryRoller: vin('Натяжной ролик навесного — по VIN', 'Зависит от комплектации'),
    coils: noCoils(),
    wires: vin('8200152078', 'Комплект проводов, 4 шт.'),
    modules: vin('8200386451', 'Модуль зажигания 8V'),
  },
  {
    id: 'renault-h4m',
    test: /H4M|HR16/i,
    rollers: chainRollers(),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Поликлиновой ремень 7PK1125 / 7PK1130'),
    coils: exact('224332428R', '4 индивидуальные катушки', 'Провода не применяются.'),
    wires: noWires(),
    modules: noModule(),
  },
  {
    id: 'opel-z18xe',
    test: /Z18XE/i,
    rollers: exact(
      'Комплект ГРМ 1606348 / 93188229',
      'Натяжной и обводной в комплекте',
      'Ремень 90531677 / 24451895, 162 зуб. × 20 мм.'
    ),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Ремень 6PK1725 / 6PK1730'),
    coils: noCoils('Модуль зажигания Opel'),
    wires: vin('90506104', 'Комплект проводов, 4 шт.'),
    modules: vin('1208003 / 90506103', 'Модуль зажигания Opel Z18XE'),
  },
  {
    id: 'faw-ca4',
    test: /CA4GB15TD/i,
    rollers: chainRollers(),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Поликлиновой ремень 6PK'),
    coils: vin('Индивидуальные катушки — по VIN', '4 шт., прямой впрыск'),
    wires: noWires(),
    modules: noModule(),
  },
  {
    id: 'azimut-turbo',
    test: /1\.5\s*л\s*турбо|1\.5T/i,
    rollers: chainRollers(),
    accessoryRoller: vin('Ролик навесного — по VIN', 'Поликлиновой ремень 6PK'),
    coils: vin('Индивидуальные катушки — по VIN', 'Прямой впрыск, 4 цилиндра'),
    wires: noWires(),
    modules: noModule(),
  },
];

const FALLBACK = {
  rollers: vin('Ролики ГРМ — по VIN', 'Тип привода уточняется по двигателю'),
  accessoryRoller: vin('Ролик навесного — по VIN', 'Зависит от комплектации'),
  coils: vin('Катушки зажигания — по VIN', 'Индивидуальные или модуль'),
  wires: vin('Бронепровода — по VIN', 'Зависит от системы зажигания'),
  modules: vin('Модуль зажигания — по VIN', 'Зависит от системы зажигания'),
};

/** Возвращает данные по узлам для LADA/ВАЗ или null для других марок. */
export function getLadaParts(car) {
  if (!car) return null;
  const brand = `${car.brand || ''} ${car.family || ''}`;
  if (!/LADA|ВАЗ|VAZ|Ока|ВИС/i.test(brand)) return null;

  const haystack = `${car.family || ''} ${car.model || ''} ${car.engine || ''}`;
  const rule = RULES.find((item) => item.test.test(haystack) && !(item.exclude && item.exclude.test(haystack)));
  return rule ? { ...FALLBACK, ...rule } : { ...FALLBACK, id: 'lada-default' };
}
