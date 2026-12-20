/**
 * VDS-правила для локального VIN-декодера NV86 AuToMix.
 *
 * В европейских VIN концерна VAG (WVW…, TMB…, WAU…, XW8… и т.п.) платформа
 * зашита в 7–8 символах (например, WVWZZZ1KZ… → «1K» = Golf V/VI, Jetta V).
 * У Nissan/Subaru/Mazda код кузова/поколения стоит в VDS и ищется подстрокой.
 * Возвращаем подсказку модели и токены поколения, по которым App сужает
 * карточки `${family} ${model}`; если токен не нашёлся — остаётся марка.
 */

const VAG_WMIS = new Set([
  'WVW', 'WV1', 'WV2', 'WVG', '1VW', '3VW', '9BW', '8AW', 'LSV', 'LWV', 'MHB',
  'WAU', 'WUA', 'TRU', 'WA1', 'LFV', 'TMB', 'TM9', 'XW8', 'VSS',
]);

const vag = (modelHint, genTokens, modelHints) => ({
  modelHint,
  modelHints: modelHints || (modelHint ? [modelHint] : []),
  genTokens: genTokens || [],
});

const VAG_PLATFORM = {
  // Volkswagen
  '17': vag('Golf', ['171']),
  '19': vag('Golf', ['191']),
  '1H': vag('Golf', ['1H1']),
  '1J': vag('Golf', ['1J1', '1J2', '1J5', '1J6'], ['Golf', 'Bora']),
  '1K': vag('Golf', ['1K1', '1K2', '5K1'], ['Golf', 'Jetta']),
  '5K': vag('Golf', ['5K1']),
  '5G': vag('Golf', ['5G1']),
  AU: vag('Golf', ['AU1']),
  CD: vag('Golf', ['CD1']),
  '9N': vag('Polo', ['9N']),
  '6R': vag('Polo', ['6R']),
  '6C': vag('Polo', []),
  '61': vag('Polo', ['612', '614']),
  CK: vag('Polo', ['CK4']),
  '32': vag('Passat', ['32']),
  '3A': vag('Passat', ['3A']),
  '3B': vag('Passat', ['3B']),
  '3C': vag('Passat', ['3C']),
  '3G': vag('Passat', ['3G']),
  '5N': vag('Tiguan', ['5N']),
  AD: vag('Tiguan', ['AD']),
  CT: vag('Tiguan', ['CT']),
  '7L': vag('Touareg', ['7L']),
  '7P': vag('Touareg', ['7P']),
  CR: vag('Touareg', ['CR']),
  '2H': vag('Amarok', ['2H']),
  CA: vag('Teramont', ['CA']),
  CP: vag('Taos', ['CP']),
  A1: vag('T-Roc', ['T-Roc']),
  '5C': vag('Beetle', ['Beetle']),
  '9C': vag('Beetle', ['Beetle']),
  '13': vag('Scirocco', ['Scirocco']),
  '7N': vag('Sharan', ['Sharan']),
  '7M': vag('Sharan', ['Sharan']),
  '1T': vag('Touran', ['Touran']),
  '5T': vag('Touran', ['Touran']),
  '2K': vag('Caddy', ['Caddy']),
  '7H': vag('Transporter', ['T5', 'T6']),
  '7E': vag('Transporter', ['T5', 'T6']),
  '16': vag('Jetta', ['162']),
  '162': vag('Jetta', ['162']),
  BU: vag('Jetta', ['BU3']),
  // Audi
  '8L': vag('A3', ['8L1']),
  '8P': vag('A3', ['8P']),
  '8V': vag('A3', ['8V']),
  '8Y': vag('A3', ['8Y']),
  '8A': vag('80', ['B3', 'B4']),
  '89': vag('90', ['B2', 'B3']),
  '4A': vag('100', ['C4']),
  '4B': vag('A6', ['C5']),
  '4F': vag('A6', ['C6']),
  '4G': vag('A6', ['C7', '4GA']),
  '4K': vag('A6', ['C8']),
  '8D': vag('A4', ['B5']),
  '8E': vag('A4', ['B6', 'B7']),
  '8K': vag('A4', ['B8']),
  '8W': vag('A4', ['B9']),
  '8T': vag('A5', ['8T']),
  F5: vag('A5', ['F5']),
  '4L': vag('Q7', ['4L']),
  '4M': vag('Q7', ['4M'], ['Q7', 'Q8']),
  '8R': vag('Q5', ['8R']),
  FY: vag('Q5', ['FY']),
  '8U': vag('Q3', ['8U']),
  F3: vag('Q3', ['F3']),
  GA: vag('Q2', ['GAB']),
  '4H': vag('A8', ['D4']),
  '4E': vag('A8', ['D3']),
  '4D': vag('A8', ['D2']),
  '8X': vag('A1', ['8X']),
  GB: vag('A1', ['GBA']),
  '8Z': vag('A2', ['8Z0']),
  '8J': vag('TT', ['8J']),
  '8N': vag('TT', ['8N']),
  FV: vag('TT', ['FV']),
  // Skoda
  '1U': vag('Octavia', ['1U']),
  '1Z': vag('Octavia', ['1Z']),
  '5E': vag('Octavia', ['5E']),
  NE: vag('Octavia', ['NE', '5E']),
  NX: vag('Octavia', ['NX']),
  '6Y': vag('Fabia', ['6Y']),
  '5J': vag('Fabia', ['5J'], ['Fabia', 'Roomster']),
  NJ: vag('Fabia', ['NJ']),
  NH: vag('Rapid', ['NH3']),
  NK: vag('Rapid', ['NK3']),
  '5L': vag('Yeti', ['5L']),
  NU: vag('Karoq', ['NU']),
  NS: vag('Kodiaq', ['NS']),
  '3T': vag('Superb', ['3T']),
  '3V': vag('Superb', ['3V']),
  '3U': vag('Superb', ['3U']),
};

function detectVag(vin) {
  const wmi = vin.slice(0, 3);
  if (!VAG_WMIS.has(wmi)) return null;
  // Евро/РФ/Япония VAG: позиции 5–7 обычно ZZZ, платформа на 7–8 (индексы 6–7)
  const vds = vin.slice(3, 9);
  if (vds.slice(1, 3) !== 'ZZ') return null;
  const code = vds.slice(3, 5);
  return VAG_PLATFORM[code] || null;
}

// Кузов/поколение Nissan и Infiniti в VDS
const NISSAN_CODES = [
  ['J12', 'Qashqai', ['J12']],
  ['J11', 'Qashqai', ['J11']],
  ['J10', 'Qashqai', ['J10']],
  ['T33', 'X-Trail', ['T33']],
  ['T32', 'X-Trail', ['T32']],
  ['T31', 'X-Trail', ['T31']],
  ['T30', 'X-Trail', ['T30']],
  ['E11', 'Note', ['E11']],
  ['C11', 'Tiida', ['C11']],
  ['C13', 'Tiida', ['C13']],
  ['F15', 'Juke', ['F15']],
  ['B17', 'Sentra', ['B17']],
  ['B10', 'Almera', ['B10']],
  ['N16', 'Almera', ['N16']],
  ['G15', 'Almera', ['G15']],
  ['P12', 'Primera', ['P12']],
  ['J31', 'Teana', ['J31']],
  ['J32', 'Teana', ['J32']],
  ['L33', 'Teana', ['L33']],
  ['Z51', 'Murano', ['Z51']],
  ['Z52', 'Murano', ['Z52']],
  ['Z50', 'Murano', ['Z50']],
  ['R51', 'Pathfinder', ['R51']],
  ['D40', 'Pathfinder', ['D40']],
  ['D10', 'Terrano', ['D10']],
  ['Y62', 'Patrol', ['Y62']],
];

function detectNissan(vin) {
  const vds = vin.slice(3, 10);
  for (const [code, model, tokens] of NISSAN_CODES) {
    if (vds.includes(code)) {
      return { modelHint: model, modelHints: [model], genTokens: tokens };
    }
  }
  return null;
}

function detectSubaru(vin) {
  const vds = vin.slice(3, 10);
  const code = vin.slice(3, 5);
  const map = {
    SH: ['Forester', 'SH'], SJ: ['Forester', 'SJ'], SK: ['Forester', 'SK'],
    SF: ['Forester', 'SF'], SG: ['Forester', 'SG'],
    BR: ['Outback', 'BR'], BS: ['Outback', 'BS'], BT: ['Outback', 'BT'],
    BM: ['Legacy', 'BM'], BN: ['Legacy', 'BN'],
    GP: ['XV', 'GP'], GT: ['XV', 'GT'],
    GJ: ['Impreza', 'GJ'], GK: ['Impreza', 'GK'],
    GD: ['Impreza', 'GD'], GE: ['Impreza', 'GE'], GC: ['Impreza', 'GC'], GG: ['Impreza', 'GG'],
  };
  // У Forester/XV код часто стоит сразу после WMI (JF2SH…, JF1GP…)
  const direct = map[code] || map[vds.slice(2, 4)] || map[vds.slice(4, 6)];
  if (!direct) return null;
  return { modelHint: direct[0], modelHints: [direct[0]], genTokens: [direct[1]] };
}

function detectMazda(vin) {
  const code = vin.slice(3, 5);
  const map = {
    BK: 'Mazda3', BL: 'Mazda3', BM: 'Mazda3', BP: 'Mazda3',
    DE: 'Mazda2', DY: 'Mazda2',
    GG: 'Mazda6', GH: 'Mazda6', GJ: 'Mazda6',
    KE: 'CX-5', KF: 'CX-5',
    ER: 'CX-7', TB: 'CX-9', TC: 'CX-9',
    NC: 'MX-5', ND: 'MX-5',
  };
  const model = map[code];
  if (!model) return null;
  return { modelHint: model, modelHints: [model], genTokens: [code] };
}

/**
 * Подсказки по заводу: для части VIN модель однозначно определяется местом
 * сборки (например, XW7 — только Camry во Всеволожске). Это лучше, чем
 * показывать все 74 карточки Toyota.
 */
const PLANT_HINTS = {
  XW7: { modelHint: 'Camry', modelHints: ['Camry'] },
  NMT: { modelHint: 'Corolla', modelHints: ['Corolla'] },
  VNK: { modelHint: 'Yaris', modelHints: ['Yaris', 'Yaris Cross'] },
  SB1: { modelHint: 'Avensis', modelHints: ['Avensis', 'Auris'] },
  '2T2': { modelHint: 'RX', modelHints: ['RX'] },
};

/**
 * Дополнительные подсказки по VIN/марке. Возвращает null или
 * { modelHint, modelHints, genTokens }.
 */
export function detectVinExtra(vin, wmi, brands) {
  if (brands.includes('Toyota') || brands.includes('Lexus')) {
    const plant = PLANT_HINTS[wmi];
    if (plant) return { modelHint: plant.modelHint, modelHints: plant.modelHints, genTokens: [] };
    return null;
  }

  if (brands.includes('Nissan') || brands.includes('Infiniti')) {
    return detectNissan(vin);
  }
  if (brands.includes('Subaru')) return detectSubaru(vin);
  if (brands.includes('Mazda')) return detectMazda(vin);

  // VAG: платформа по WMI + позициям 7–8 подходит для Volkswagen/Audi/Skoda/SEAT
  if (brands.some((b) => ['Volkswagen', 'Audi', 'Skoda', 'SEAT'].includes(b))) {
    return detectVag(vin);
  }
  return null;
}
