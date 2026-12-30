/**
 * Тип кузова автомобиля для иконки модели в карточке.
 *
 * В cars.json нет отдельного поля «кузов», поэтому тип определяется по
 * названию семейства/модели. Для смешанных записей (несколько кузовов в
 * одной конфигурации) берётся преобладающий/первый тип. Набор намеренно
 * небольшой: 8 силуэтов покрывают весь каталог.
 */

export const BODY_TYPES = {
  sedan: { id: 'sedan', label: 'Седан' },
  hatch: { id: 'hatch', label: 'Хэтчбек / лифтбек' },
  wagon: { id: 'wagon', label: 'Универсал' },
  suv: { id: 'suv', label: 'Кроссовер / внедорожник' },
  pickup: { id: 'pickup', label: 'Пикап' },
  van: { id: 'van', label: 'Фургон / микроавтобус' },
  minivan: { id: 'minivan', label: 'Минивэн' },
  coupe: { id: 'coupe', label: 'Купе / родстер' },
};

const clean = (value) => String(value || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

export function getCarBodyType(car) {
  const brand = clean(car?.brand);
  const text = `${clean(car?.family)} ${clean(car?.model)}`;
  const t = `${brand} ${text}`;
  const has = (re) => re.test(t);
  let id = 'sedan';

  if (brand === 'lada') {
    if (has(/надежда|2120/)) id = 'minivan';
    else if (has(/niva|нива/)) id = has(/пикап|pickup/) ? 'pickup' : 'suv';
    else if (has(/вис-?2349|\b2349\b/)) id = 'pickup';
    else if (has(/ока|\boka\b/)) id = 'hatch';
    else if (has(/классика/)) id = has(/2102|2104/) ? 'wagon' : 'sedan';
    else if (has(/samara|самара/)) id = 'hatch';
    else if (has(/lada 110/)) {
      if (has(/2111|21113|21114/)) id = 'wagon';
      else if (has(/2112|21123|21124/)) id = 'hatch';
    } else if (has(/kalina|калина/)) {
      const uni = t.search(/универсал|cross|1117|2194/);
      const hatchPos = t.search(/хэтчбек|2192/);
      id = uni !== -1 && (hatchPos === -1 || uni < hatchPos) ? 'wagon' : 'hatch';
    } else if (has(/vesta|веста/)) {
      if (has(/седан/) && has(/\bsw\b|cross|универсал/)) id = 'sedan';
      else id = has(/\bsw\b|универсал/) ? 'wagon' : has(/cross|кросс/) ? 'suv' : 'sedan';
    } else if (has(/granta|гранта/)) {
      if (has(/liftback|лифтбек/)) id = 'hatch';
      else if (has(/cross|кросс/) && !has(/2190|2191|2192/)) id = 'suv';
    } else if (has(/iskra|искра/)) {
      if (has(/седан/)) id = 'sedan';
      else id = has(/\bsw\b|универсал/) ? 'wagon' : 'sedan';
    } else if (has(/largus|ларгус/)) id = 'van';
    else if (has(/xray|хрей/)) id = 'suv';
    else if (has(/x-cross|xcross/)) id = 'suv';
  } else if (brand === 'уаз') {
    if (has(/буханка/)) id = 'van';
    else if (has(/пикап|pickup/)) id = 'pickup';
    else if (has(/профи|карго/)) id = 'van';
    else id = 'suv';
  } else if (brand === 'газ') {
    if (has(/31022|31023|универсал/)) id = 'wagon';
    else if (has(/газель|соболь|баргузин|валдай/)) id = 'van';
    else id = 'sedan';
  } else if (brand === 'hyundai') {
    if (has(/porter/)) id = 'van';
    else if (has(/starex|staria|matrix|h-1/)) id = 'minivan';
    else if (has(/getz|i30|veloster/)) id = 'hatch';
    else if (has(/santa fe|creta|tucson|ix35|palisade|kona|venue/)) id = 'suv';
  } else if (brand === 'kia') {
    if (has(/carnival/)) id = 'minivan';
    else if (has(/rio.*(x-line|\bx\b)|x-line/)) id = 'hatch';
    else if (has(/soul|picanto|ceed/)) id = 'hatch';
    else if (has(/sportage|sorento|mohave|seltos/)) id = 'suv';
  } else if (brand === 'renault') {
    if (has(/master|trafic|kangoo|dokker/)) id = 'van';
    else if (has(/scenic/)) id = 'minivan';
    else if (has(/koleos|duster|kaptur|arkana/)) id = 'suv';
    else if (has(/sandero|stepway/)) id = 'hatch';
  } else if (brand === 'nissan') {
    if (has(/navara|np300|frontier|titan|pickup/)) id = 'pickup';
    else if (has(/elgrand|serena|quest|cube|livina/)) id = 'minivan';
    else if (has(/wingroad|\bad\b/)) id = 'wagon';
    else if (has(/gt-r|370z|fairlady/)) id = 'coupe';
    else if (has(/almera|primera|teana|maxima|cefiro|sunny|sylphy|altima|skyline|fuga|cima|sentra|bluebird/)) id = 'sedan';
    else if (has(/note|tiida|juke|micra|leaf|dayz|roox|moco|pixo/)) id = 'hatch';
    else id = 'suv';
  } else if (brand === 'opel') {
    if (has(/vivaro|movano|combo/)) id = 'van';
    else if (has(/zafira|meriva/)) id = 'minivan';
    else if (has(/mokka|antara/)) id = 'suv';
    else if (has(/astra|corsa/)) id = 'hatch';
  } else if (brand === 'volkswagen') {
    if (has(/amarok/)) id = 'pickup';
    else if (has(/caddy|transporter|caravelle|multivan|\bt5\b|\bt6\b/)) id = 'van';
    else if (has(/touran|sharan/)) id = 'minivan';
    else if (has(/scirocco|beetle/)) id = 'coupe';
    else if (has(/tiguan|taos|teramont|atlas|touareg|t-roc|t-cross|taigo|nivus|tharu|tayron|talagon|tavendor|\bid\.?[456]/)) id = 'suv';
    else if (has(/id\.?3|golf|polo iv|лифтбек/)) id = 'hatch';
    else id = 'sedan';
  } else if (brand === 'skoda') {
    if (has(/roomster|praktik/)) id = 'van';
    else if (has(/fabia/)) id = 'hatch';
    else if (has(/yeti|karoq|kodiaq/)) id = 'suv';
  } else if (brand === 'toyota') {
    if (has(/hilux|tundra|\bdyna\b|toyoace|heavy duty truck/)) id = 'pickup';
    else if (has(/alphard|vellfire|estima|previa|\bwish\b|noah|voxy|sienna|granvia|\bisis\b|\bgaia\b|nadia|picnic|\bopa\b|avanza|sienta|ractis|raum|porte|spade|verso/)) id = 'minivan';
    else if (has(/hiace|\blite ?ace\b|town ace|probox|master ace|proace|modell f|coaster|succeed/)) id = 'van';
    else if (has(/land cruiser|prado|rav ?4|highlander|kluger|venza|harrier|c-hr|crown crossover|corolla cross|yaris cross|4 ?runner|fj cruiser|fortuner|sequoia|\bcami\b|\brush\b|urban cruiser/)) id = 'suv';
    else if (has(/celica|supra|soarer|mr ?2|gt ?86|paseo|curren|\bsera\b|corolla levin|camry solara/)) id = 'coupe';
    else if (has(/caldina|fielder|\bmatrix\b/)) id = 'wagon';
    else if (has(/yaris|vitz|auris|prius|funcargo|\bbb\b|passo|\bist\b|aygo|\biq\b|duet|\bcorsa\b|starlet|tercel|corolla fx|\bwill (?:cypha|vi)\b/)) id = 'hatch';
  } else if (brand === 'mitsubishi') {
    if (has(/l200/)) id = 'pickup';
    else if (has(/asx|outlander|eclipse cross|pajero/)) id = 'suv';
  } else if (brand === 'mazda') {
    if (has(/mx-5|rx-8/)) id = 'coupe';
    else if (has(/cx-|tribute/)) id = 'suv';
    else if (has(/mazda2|demio/)) id = 'hatch';
    else if (has(/mazda5|premacy|\bmpv\b/)) id = 'minivan';
  } else if (brand === 'chevrolet') {
    if (has(/spark|matiz/)) id = 'hatch';
    else if (has(/rezzo|orlando/)) id = 'minivan';
    else if (has(/captiva|tahoe|trailblazer|niva/)) id = 'suv';
  } else if (brand === 'infiniti') {
    if (has(/q60/)) id = 'coupe';
    else if (has(/qx|ex25|ex35|ex37|fx35|fx45|fx37|fx50/)) id = 'suv';
    else if (has(/q30/)) id = 'hatch';
  } else if (brand === 'ford') {
    if (has(/transit/)) id = 'van';
    else if (has(/ranger/)) id = 'pickup';
    else if (has(/ecosport|kuga|maverick|escape|territory|explorer/)) id = 'suv';
    else if (has(/fusion|b-max/)) id = 'minivan';
    else if (has(/c-max|s-max|galaxy/)) id = 'minivan';
    else if (has(/fiesta|focus/)) id = 'hatch';
  } else if (brand === 'audi') {
    if (has(/allroad/)) id = 'wagon';
    else if (has(/\btt\b/)) id = 'coupe';
    else if (has(/\ba5\b/)) id = 'coupe';
    else if (has(/\bq[2-8]\b|e-tron/)) id = 'suv';
    else if (has(/\ba[1237]\b/)) id = 'hatch';
  } else if (brand === 'lexus') {
    if (has(/\b(rx|nx|gx|lx|ux)\b/)) id = 'suv';
    else if (has(/\brc\b/)) id = 'coupe';
  } else if (brand === 'volvo') {
    if (has(/xc|cross country|ex[349]0|\bc40\b/)) id = 'suv';
    else if (has(/v40|v50|v60|v70|v90/)) id = 'wagon';
    else if (has(/c70/)) id = 'coupe';
    else if (has(/c30/)) id = 'hatch';
  } else if (brand === 'bmw') {
    if (has(/\bx[1-7]\b|ix[13]/)) id = 'suv';
    else if (has(/\bz4\b|4 series|6 series|8 series/)) id = 'coupe';
    else if (has(/1 series/)) id = 'hatch';
    else if (has(/2 series/)) id = 'minivan';
    else if (has(/\bi[34]\b/)) id = 'hatch';
  } else if (brand === 'subaru') {
    if (has(/forester|\bxv\b|crosstrek|outback/)) id = 'suv';
    else if (has(/impreza/)) id = 'hatch';
  } else if (brand === 'changan') {
    if (has(/alsvin|eado/)) id = 'sedan';
    else if (has(/uni-v/)) id = 'hatch';
    else id = 'suv';
  } else if (brand === 'tank' || brand === 'jetour' || brand === 'jaecoo' || brand === 'haval') {
    id = 'suv';
  } else if (brand === 'chery / tenet') {
    id = 'suv';
  } else if (brand === 'belgee / geely') {
    id = has(/s50|emgrand(?! x7)/) ? 'sedan' : 'suv';
  } else if (brand === 'solaris') {
    if (has(/krx/)) id = 'hatch';
    else if (has(/\bhc\b/)) id = 'suv';
  } else if (brand === 'москвич') {
    if (has(/князь|юрий|412|2140|2138/)) id = 'sedan';
    else if (has(/2141|святогор|москвич 6/)) id = 'hatch';
    else id = 'suv';
  } else if (brand === 'иж') {
    id = has(/комби|2715|2717/) ? 'van' : 'hatch';
  } else if (brand === 'тагаз') {
    id = has(/estina|corda/) ? 'sedan' : 'suv';
  } else if (brand === 'заз') {
    if (has(/forza|таврия/)) id = 'hatch';
    else if (has(/славута|дана/)) id = 'wagon';
  } else if (brand === 'suzuki') {
    if (has(/swift|splash|liana|aerio|ignis|solio|xbee|\balto\b|wagon r|hustler|spacia|every|mr wagon/)) id = 'hatch';
    else if (has(/ertiga|wagon r\+/)) id = 'minivan';
    else if (has(/across|swace|landy/)) id = 'suv';
    else if (has(/kizashi/)) id = 'sedan';
    else if (has(/fronx|ciaz/)) id = 'sedan';
    else id = 'suv'; // vitara, grand vitara, sx4, s-cross, jimny
  }

  return BODY_TYPES[id] || BODY_TYPES.sedan;
}
