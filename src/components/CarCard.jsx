import React, { useEffect, useState } from 'react';
import { Copy, ChevronRight, Snowflake, Wrench, Scale, Bookmark, Flame, Settings, Wind } from 'lucide-react';
import LiquidTabs from './LiquidTabs';
import { highlightMatch } from '../utils/highlightMatch';
import { getCarImage } from '../utils/carImages';
import CarBodyIcon from './CarBodyIcon';
import { formatCarTitle, getTimingBadge, parseSparkThreadSpecs } from '../utils/smartSearch';
import { getPartInfo, getKits, countCarParts } from '../utils/parts';
import { splitTopLevel, stripParens } from '../utils/plugText';

const CARD_TABS = [
  { id: 'plugs', label: 'Свечи', icon: Flame },
  { id: 'timing', label: 'ГРМ', icon: Settings },
  { id: 'wipers', label: 'Щётки', icon: Wind },
];

function short(value = '', limit = 34) {
  const firstGroup = splitTopLevel(String(value), '|')[0] || '';
  const text = stripParens(firstGroup);
  if (!text) return '—';
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

// В карточке — только основной артикул без пояснений в скобках:
// полный список с типами есть во вкладке автомобиля.
function primary(value = '') {
  const text = String(value).split(/[(,|]/)[0].replace(/\s+/g, ' ').trim();
  return text || '—';
}

function PanelRow({ label, value, onCopy, copyTitle }) {
  return (
    <div className="car-panel-row">
      <span className="rp-label">{label}</span>
      <span className="rp-lead" aria-hidden="true" />
      <span className="rp-value">{value}</span>
      {onCopy && (
        <button
          type="button"
          className="copy-mini"
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }}
          title={copyTitle || 'Скопировать'}
          aria-label={copyTitle || 'Скопировать'}
        >
          <Copy className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

export default React.memo(function CarCard({
  car,
  onSelectCar,
  onToggleCompare,
  isCompared,
  onToggleGarage,
  isInGarage = false,
  winterMode,
  searchQuery = '',
  onCopyText,
  preferredTab = 'plugs',
}) {
  const [cardTab, setCardTab] = useState(preferredTab);

  useEffect(() => {
    setCardTab(preferredTab);
  }, [preferredTab]);

  const drive = getTimingBadge(car.timing);
  const driveDot =
    drive.type === 'chain'
      ? 'bg-emerald-400'
      : drive.type === 'gear'
        ? 'bg-sky-400'
        : drive.type === 'none' || drive.type === 'unknown'
          ? 'bg-slate-400'
          : 'bg-amberGold-400';

  const title = formatCarTitle(car);
  const carImage = getCarImage(car);
  const plugs = getPartInfo(car, 'plugs');
  const timing = getPartInfo(car, 'timing');
  const wipers = getPartInfo(car, 'wipers');
  const kitCount = getKits(car).length;
  const partCount = countCarParts(car);
  const threadSpecs = parseSparkThreadSpecs(car.thread).slice(0, 4);

  const open = () => onSelectCar(car, cardTab);

  return (
    <article
      onClick={open}
      className="car-card group h-full cursor-pointer"
    >
      {/* Растянутая кнопка: даёт клавиатуре и скринридерам одну понятную
          цель на карточку, при этом вложенные кнопки (сравнение, вкладки,
          копирование) остаются отдельными элементами. */}
      <button
        type="button"
        className="car-open-hit"
        onClick={(e) => {
          e.stopPropagation();
          open();
        }}
        aria-label={`Открыть техкарту: ${car.brand} ${title}`}
      />
      <div className={`car-media${carImage.kind === 'render' ? ' is-render' : ''}`}>
        <img
          src={carImage.src}
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />

        <div className="car-badges">
          <span className="car-badge car-badge--brand">{highlightMatch(car.brand, searchQuery)}</span>
          <span className="car-badge">{car.years || 'Года выпуска'}</span>
          <span className="car-badge">
            <span className={`h-1.5 w-1.5 rounded-full ${driveDot}`} aria-hidden="true" />
            {drive.label}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCompare(car);
          }}
          aria-label={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
          aria-pressed={isCompared}
          className={`car-compare ${isCompared ? 'is-on' : ''}`}
          title={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
        >
          <Scale className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleGarage?.(car);
          }}
          aria-label={isInGarage ? 'Убрать из гаража' : 'Добавить в гараж'}
          aria-pressed={isInGarage}
          className={`car-garage ${isInGarage ? 'is-on' : ''}`}
          title={isInGarage ? 'Убрать из гаража' : 'Добавить в гараж'}
        >
          <Bookmark className="h-4 w-4" fill={isInGarage ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="car-titleplate">
        <div className="car-title-row">
          <CarBodyIcon car={car} />
          <h3>{highlightMatch(title, searchQuery)}</h3>
        </div>
        <div className="car-engine">
          <Wrench className="h-3 w-3 shrink-0" />
          <span className="break-words">{highlightMatch(car.engine, searchQuery)}</span>
        </div>
      </div>

      <div className="car-facts">
        <div className="car-fact">
          <div className="car-fact-label">Свеча NGK</div>
          <div className="car-fact-value">{primary(car.ngk)}</div>
        </div>
        <div className="car-fact">
          <div className="car-fact-label">Denso</div>
          <div className="car-fact-value">{primary(car.denso)}</div>
        </div>
        <div className="car-fact">
          <div className="car-fact-label">ГРМ</div>
          <div className="car-fact-value">{drive.label}</div>
        </div>
        <div className="car-fact">
          <div className="car-fact-label">Дворники</div>
          <div className="car-fact-value">{primary(car.wipers)}</div>
        </div>
      </div>

      <LiquidTabs
        items={CARD_TABS}
        value={cardTab}
        onChange={setCardTab}
        ariaLabel="Быстрый просмотр"
        size="sm"
        className="car-tabs liquid--flat"
      />

      <div className="car-panel">
        {cardTab === 'plugs' && (
          <>
            <PanelRow
              label="NGK"
              value={short(car.ngk, 30)}
              onCopy={() => onCopyText(short(car.ngk, 80), 'Артикул NGK скопирован')}
              copyTitle="Скопировать NGK"
            />
            <PanelRow
              label="Denso"
              value={short(car.denso, 30)}
              onCopy={() => onCopyText(short(car.denso, 80), 'Артикул Denso скопирован')}
              copyTitle="Скопировать Denso"
            />
            {threadSpecs.map((row) => (
              <PanelRow key={row.label} label={row.label} value={row.value} />
            ))}
            <div className="car-panel-note">{plugs.interval || 'Интервал — в техкарте'}</div>
          </>
        )}

        {cardTab === 'timing' && (
          <>
            <PanelRow label="Тип" value={drive.label} />
            <PanelRow
              label="Привод"
              value={short(car.timing, 34)}
              onCopy={() => onCopyText(car.timing.split('|')[0].trim(), 'Артикул ГРМ скопирован')}
              copyTitle="Скопировать ГРМ"
            />
            <PanelRow label="Ремни" value={short(car.belts, 34)} />
            <div className="car-panel-note">{timing.note}</div>
          </>
        )}

        {cardTab === 'wipers' && (
          <>
            <PanelRow label="Передние" value={wipers.primary} />
            {car.wipers && /задн/i.test(car.wipers) && (
              <PanelRow label="Задняя" value={short(car.wipers.split('|').find((s) => /задн/i.test(s)) || '—', 30)} />
            )}
            <PanelRow label="Крепление" value={short(wipers.note.replace(/^Крепление:\s*/i, ''), 26)} />
            <div className="car-panel-note">Размеры уточняйте по году выпуска</div>
          </>
        )}
      </div>

      {/* Зимний интервал — только когда включён режим −40 °C */}
      {winterMode && car.intervalWinter && (
        <div className="car-winter">
          <Snowflake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-frost-400" />
          <div>
            <strong>−40 °C · замена</strong>
            <div>{car.intervalWinter}</div>
          </div>
        </div>
      )}

      <div className="car-footer">
        <span>№ {car.id} · {partCount} поз. · {kitCount} компл.</span>
        <span className="car-open">
          Техкарта
          <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
});
