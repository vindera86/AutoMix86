/**
 * Card image picker.
 *
 * LADA cards use the official renders from lada.ru (cut out of their white
 * background), matched by family and then by body style in the model name.
 * Other brands use the photo that exist.ru shows for the closest model
 * (src/data/carPhotos.json, built once per catalogue). Cards with no match
 * fall back to four studio shots picked by body type.
 *
 * Every entry returns { src, kind }, where kind is 'render' for a transparent
 * car render and 'photo' for a full-bleed studio photograph.
 */

import carPhotos from '../data/carPhotos.json';
import carGallery from '../data/carGallery.json';
import { getCarBodyType } from './carBodyType';

const LADA = 'assets/cars/lada/';
const GALLERY = 'assets/cars/wiki/';

const PHOTOS = {
  sedan: 'assets/cars/sedan.jpg',
  suv: 'assets/cars/suv.jpg',
  van: 'assets/cars/van.jpg',
  hatch: 'assets/cars/hatch.jpg',
};

const render = (name) => ({ src: `${LADA}${name}.webp`, kind: 'render' });
const photo = (name) => ({ src: PHOTOS[name], kind: 'photo' });

// First matching rule wins, so put the narrow bodies before the wide ones.
const LADA_FAMILIES = [
  {
    family: /^Lada Vesta$/i,
    rules: [
      [/sw\s*[\/,·]?\s*-?\s*cross|универсал\s*кросс/i, 'vesta-sw-cross'],
      [/sport|спорт/i, 'vesta-sport'],
      [/\bsw\b|универсал/i, 'vesta-sw'],
      [/cross|кросс/i, 'vesta-cross'],
      [/.*/, 'vesta-sedan'],
    ],
  },
  {
    family: /^Lada Granta$/i,
    rules: [
      [/liftback|лифтбек/i, 'granta-liftback'],
      [/cross|кросс/i, 'granta-cross'],
      [/.*/, 'granta-sedan'],
    ],
  },
  {
    family: /^Lada Iskra$/i,
    rules: [
      [/sw\s*[\/,·]?\s*-?\s*cross|универсал\s*кросс/i, 'iskra-sw-cross'],
      [/\bsw\b|универсал/i, 'iskra-sw'],
      [/.*/, 'iskra-sedan'],
    ],
  },
  {
    family: /^Lada Largus$/i,
    rules: [
      [/фургон|van/i, 'largus-furgon'],
      [/.*/, 'largus'],
    ],
  },
  {
    family: /^Lada Niva$/i,
    rules: [
      [/travel|тревел/i, 'niva-travel'],
      [/.*/, 'niva-legend'],
    ],
  },
  { family: /^Lada Aura$/i, rules: [[/.*/, 'aura']] },
  { family: /^Lada Azimut$/i, rules: [[/.*/, 'azimut']] },
];

// Набор стоковых снимков не различает пикапы/купе/универсалы, поэтому
// подбираем ближайший силуэт по типу кузова из carBodyType.js.
const STOCK_BY_BODY = {
  sedan: 'sedan',
  hatch: 'hatch',
  wagon: 'sedan',
  suv: 'suv',
  pickup: 'suv',
  van: 'van',
  minivan: 'van',
  coupe: 'sedan',
};

export function getCarImage(car) {
  const family = car.family || '';
  const model = `${car.model || ''} ${car.family || ''}`;

  if (car.brand === 'LADA') {
    for (const group of LADA_FAMILIES) {
      if (!group.family.test(family)) continue;
      for (const [re, name] of group.rules) {
        if (re.test(model)) return render(name);
      }
    }
  }

  const existPhoto = carPhotos[String(car.id)];
  if (existPhoto) return { src: existPhoto, kind: 'render' };

  const galleryPhoto = carGallery[String(car.id)];
  if (galleryPhoto) return { src: GALLERY + galleryPhoto, kind: 'photo' };

  const body = getCarBodyType(car).id;
  return photo(STOCK_BY_BODY[body] || 'sedan');
}
