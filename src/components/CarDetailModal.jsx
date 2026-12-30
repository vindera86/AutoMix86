import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import {
  Copy,
  Check,
  Snowflake,
  Wrench,
  Settings,
  Wind,
  Package,
  Flame,
  Cable,
  Zap,
  Info,
  FileSearch,
  ShieldCheck,
  Printer,
  Bookmark,
  LayoutGrid,
} from 'lucide-react';
import { detectMountType } from './WiperMountIcons';
import { TimingBeltDiagram, PolyVRibDiagram, ClassicVBeltDiagram, ChainDiagram } from './BeltDiagrams';
import LiquidTabs from './LiquidTabs';
import { getCarImage } from '../utils/carImages';
import { formatCarTitle, getTimingBadge, parseSparkThreadSpecs, parseWipersSpecs } from '../utils/smartSearch';
import { PART_GROUPS, getPartInfo, getKits, countCarParts, cleanOem } from '../utils/parts';
import { splitTopLevel, parseDensoGroups } from '../utils/plugText';

/** Одна запись может покрывать несколько моторов: артикулы у них разные. */
function getEngineDisplacements(engine) {
  if (!engine) return [];
  const values = [];
  const re = /\d+\.\d+/g;
  let match;
  while ((match = re.exec(engine)) !== null) {
    const prev = engine[match.index - 1];
    if (prev === '×' || prev === 'x' || prev === 'X' || prev === 'M') continue;
    const value = Number(match[0]);
    if (value >= 0.6 && value <= 8) values.push(value);
  }
  return Array.from(new Set(values))
    .sort((a, b) => a - b)
    .map((v) => v.toFixed(1));
}

const TABS = [
  { id: 'plugs', label: 'Свечи', icon: Flame },
  { id: 'timing', label: 'ГРМ', icon: Settings },
  { id: 'drive', label: 'Ремни и ролики', icon: Wrench },
  { id: 'ignition', label: 'Зажигание', icon: Zap },
  { id: 'wipers', label: 'Дворники', icon: Wind },
  { id: 'kits', label: 'Комплекты', icon: Package },
];

const TAB_MAP = {
  plugs: 'plugs',
  timing: 'timing',
  belts: 'drive',
  rollers: 'drive',
  coils: 'ignition',
  wires: 'ignition',
  modules: 'ignition',
  wipers: 'wipers',
  winter: 'plugs',
  kits: 'kits',
};

function Article({ value, onCopied, label }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  return (
    <button
      type="button"
      className={`article-pill ${copied ? 'is-copied' : ''}`}
      title={`Скопировать: ${value}`}
      onClick={() => {
        onCopied?.(value, label || 'Артикул');
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }}
    >
      <span className="break-all text-left">{value}</span>
      {copied ? <Check className="h-3 w-3 shrink-0" /> : <Copy className="h-3 w-3 shrink-0 opacity-60" />}
    </button>
  );
}

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-sans text-[11.5px] font-semibold text-[color:var(--text-muted)]">
        {label}
      </span>
      <span className="break-words text-[13.5px] leading-snug text-[color:var(--text-primary)]">{value}</span>
    </div>
  );
}

function splitPills(text = '') {
  return splitTopLevel(String(text), '/|');
}

/**
 * Печатная версия техкарты. Рендерится порталом в <body> и видна только в
 * @media print (см. theme.css): на экране скрыта, при печати заменяет сайт.
 */
function PrintSpec({ car, oem }) {
  const rows = [
    ['OEM', oem],
    ['NGK', car.ngk],
    ['Denso', car.denso],
    ['Bosch / аналоги', car.bosch],
    ['Свеча: резьба, ключ, зазор', car.thread],
    ['Замена (штатно)', car.intervalNormal],
    ['Замена (зима −40 °C)', car.intervalWinter],
    ['ГРМ', car.timing],
    ['Приводные ремни', car.belts],
    ['Щётки стеклоочистителя', car.wipers],
  ].filter(([, value]) => String(value || '').trim());

  return (
    <div id="print-spec" aria-hidden="true">
      <div className="print-kicker">NV86 AutoMix · техкарта</div>
      <h1>
        {car.brand} {formatCarTitle(car)}
      </h1>
      <p className="print-meta">
        {[car.years, car.engine].filter(Boolean).join(' · ')}
      </p>
      <table>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="print-foot">
        Данные справочные: перед покупкой сверяйте артикулы по VIN или номеру двигателя.
        Источник: vindera86.github.io/AutoMix86
      </p>
    </div>
  );
}

/** Куда ведёт плитка обзора: у некоторых групп нет отдельной вкладки. */
const GROUP_TAB = {
  plugs: 'plugs',
  timing: 'timing',
  belts: 'drive',
  rollers: 'drive',
  coils: 'ignition',
  wires: 'ignition',
  modules: 'ignition',
  wipers: 'wipers',
  kits: 'kits',
};

const ACTIVE_GROUP = {
  plugs: 'plugs',
  timing: 'timing',
  drive: 'belts',
  ignition: 'coils',
  wipers: 'wipers',
  kits: 'kits',
};

const GROUP_ICONS = {
  plugs: Flame,
  timing: Settings,
  belts: Wrench,
  rollers: Wrench,
  coils: Zap,
  wires: Cable,
  modules: Zap,
  wipers: Wind,
  kits: Package,
};

/** Короткие подписи для компактной панели систем: «Бронепровода» не влезают в плитку. */
const SHORT_GROUP_LABEL = { wires: 'Провода' };

const STATUS_TEXT = { exact: 'В базе', vin: 'Подбор по VIN', none: 'Не применяется' };

function ConsumableTile({ group, info, active, onClick }) {
  const Icon = GROUP_ICONS[group.id] || Wrench;
  const status = STATUS_TEXT[info.status] || STATUS_TEXT.vin;
  const label = SHORT_GROUP_LABEL[group.id] || group.label;

  return (
    <button
      type="button"
      className={`sys-tile is-${info.status}${active ? ' is-active' : ''}`}
      onClick={onClick}
      aria-pressed={active}
      title={`${group.label}: ${info.primary || '—'} · ${status}`}
    >
      <span className="sys-tile-top">
        <Icon className="sys-tile-icon" aria-hidden="true" />
        <span className="sys-tile-label">{label}</span>
        <span className="sys-tile-led" aria-hidden="true" />
      </span>
      <span className="sys-tile-value">{info.primary || '—'}</span>
    </button>
  );
}

const PART_STATUS_VIEW = {
  exact: {
    label: 'В базе',
    className: 'border-[color:var(--border-card)] bg-[color:var(--bg-input)] text-[color:var(--text-muted)]',
  },
  vin: { label: 'Подбор по VIN', className: 'border-frost-400/35 bg-frost-500/10 text-frost-300' },
  none: {
    label: 'Не применяется',
    className: 'border-[color:var(--border-color)] bg-transparent text-[color:var(--text-muted)]',
  },
};

function PartStatus({ status }) {
  const view = PART_STATUS_VIEW[status] || PART_STATUS_VIEW.vin;
  return (
    <span className={`mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${view.className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {view.label}
    </span>
  );
}

export default function CarDetailModal({
  car,
  initialTab = 'plugs',
  onClose,
  onCopyText,
  winterMode,
  onToggleGarage,
  isInGarage = false,
}) {
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const [tab, setTab] = useState(TAB_MAP[initialTab] || 'plugs');

  useEffect(() => {
    if (car) setTab(TAB_MAP[initialTab] || 'plugs');
  }, [car?.id, initialTab]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [tab, car?.id]);

  useBodyScrollLock(Boolean(car));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (car && !dialog.open) {
      dialog.showModal();
      // Фокус — на панель, а не на первую вкладку: иначе браузер рисует
      // вокруг «Свечей» рамку фокуса при каждом открытии техкарты.
      panelRef.current?.focus({ preventScroll: true });
    }
    if (!car && dialog.open) dialog.close();
  }, [car]);

  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside = e.clientY >= r.top && e.clientY <= r.top + r.height && e.clientX >= r.left && e.clientX <= r.left + r.width;
    if (!inside) onClose();
  };

  if (!car) return null;

  const drive = getTimingBadge(car.timing);
  const info = {
    plugs: getPartInfo(car, 'plugs'),
    timing: getPartInfo(car, 'timing'),
    belts: getPartInfo(car, 'belts'),
    rollers: getPartInfo(car, 'rollers'),
    coils: getPartInfo(car, 'coils'),
    wires: getPartInfo(car, 'wires'),
    modules: getPartInfo(car, 'modules'),
    wipers: getPartInfo(car, 'wipers'),
  };
  const kits = getKits(car);
  const wipers = parseWipersSpecs(car.wipers);
  const mount = detectMountType(car.wipers);
  const threadSpecs = parseSparkThreadSpecs(car.thread);
  const engineVariants = getEngineDisplacements(car.engine);
  const hasMultiEngine = engineVariants.length > 1;
  const hasVinAlert = /по VIN|ВАЖНО/i.test(car.oem);
  const oem = cleanOem(car);
  const isClassicV = /клиновой|10×|10x/i.test(car.belts);
  const carImage = getCarImage(car);
  const partCount = countCarParts(car);
  const partInfo = { ...info, kits: getPartInfo(car, 'kits') };
  const activeGroup = ACTIVE_GROUP[tab] || 'plugs';
  const jumpToGroup = (groupId) => setTab(GROUP_TAB[groupId] || 'plugs');

  const copy = (text, label) => onCopyText?.(text, `${label}: скопировано`);

  const copyForClient = () => {
    const lines = [
      `${car.brand} ${formatCarTitle(car)} · ${car.years}`,
      `Двигатель: ${car.engine}`,
      `Свечи: ${info.plugs.primary}${info.plugs.secondary ? ` / ${info.plugs.secondary}` : ''}`,
      `ГРМ: ${info.timing.primary}`,
      `Дворники: ${info.wipers.primary}`,
      winterMode && car.intervalWinter ? `Зима −40 °C: ${car.intervalWinter}` : null,
      '— NV86 AutoMix',
    ].filter(Boolean);
    onCopyText?.(lines.join('\n'), 'Сводка для клиента скопирована');
  };

  const printSpec = () => window.print();

  return (
    <dialog
      ref={dialogRef}
      id="car-detail-dialog"
      aria-labelledby="car-dialog-title"
      onClick={handleBackdropClick}
      onClose={onClose}
      className="m-auto w-[96vw] max-w-[1180px] rounded-2xl border-0 bg-transparent p-0 text-[color:var(--text-primary)] backdrop:bg-black/80 focus:outline-none"
    >
      {createPortal(<PrintSpec car={car} oem={oem} />, document.body)}
      <div ref={panelRef} tabIndex={-1} className="sheet-panel car-sheet focus:outline-none" onClick={(e) => e.stopPropagation()}>
        <header className="car-hero">
          {/* Живой фон шапки: перелив в палитре модульного меню (янтарь + холодный синий) */}
          <div className="car-hero-aurora" aria-hidden="true">
            <span className="car-hero-blob car-hero-blob--a" />
            <span className="car-hero-blob car-hero-blob--b" />
            <span className="car-hero-blob car-hero-blob--c" />
            <span className="car-hero-blob car-hero-blob--d" />
            <span className="car-hero-sheen" />
          </div>
          <span className="car-hero-grid" aria-hidden="true" />
          <span className="car-hero-scan" aria-hidden="true" />

          <div className="car-hero-inner">
            <div className="car-hero-copy">
              <div className="car-hero-chips">
                <span className="car-chip car-chip--brand">{car.brand}</span>
                <span className="car-chip">{car.years}</span>
                <span className="car-chip car-chip--id">№ {car.id}</span>
              </div>

              <h2 id="car-dialog-title" className="car-hero-title">
                {formatCarTitle(car)}
              </h2>

              <p className="car-hero-engine">
                <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{car.engine}</span>
              </p>

              {hasMultiEngine && (
                <p className="car-hero-warn">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Запись охватывает моторы {engineVariants.join(' / ')} л. Артикулы могут отличаться — сверьте по VIN.
                  </span>
                </p>
              )}
            </div>

            <figure className={`car-hero-media${carImage.kind === 'photo' ? ' is-photo' : ''}`}>
              <span className="car-hero-glow" aria-hidden="true" />
              <span className="car-hero-reticle" aria-hidden="true" />
              <img
                className="car-hero-img"
                src={carImage.src}
                alt={`${car.brand} ${formatCarTitle(car)}`}
                decoding="async"
              />
            </figure>
          </div>

          <div className="car-hero-stats">
            <span className="car-stat">
              <Settings aria-hidden="true" />
              <span>
                <i>Привод ГРМ</i>
                <b>{drive.label}</b>
              </span>
            </span>
            <span className="car-stat">
              <Package aria-hidden="true" />
              <span>
                <i>Расходники</i>
                <b>
                  {partCount} из {PART_GROUPS.length}
                </b>
              </span>
            </span>
            <span className="car-stat">
              <LayoutGrid aria-hidden="true" />
              <span>
                <i>Комплекты ТО</i>
                <b>{kits.length}</b>
              </span>
            </span>
            <span className="car-hero-mark" aria-hidden="true">
              NV86 · Техкарта
            </span>
          </div>
        </header>

        <div className="sheet-tabs car-modal-tabs">
          <LiquidTabs items={TABS} value={tab} onChange={setTab} ariaLabel="Разделы техкарты" size="sm" />
        </div>

        <div ref={bodyRef} className="sheet-body car-modal-body">
          <section className="sys-panel" aria-label="Системы автомобиля">
            <div className="sys-head">
              <span className="sys-title">
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Системы авто
              </span>
              <span className="sys-meta">
                {partCount} из {PART_GROUPS.length} в базе · {kits.length} компл.
              </span>
            </div>
            <div className="sys-rail">
              {PART_GROUPS.map((group) => (
                <ConsumableTile
                  key={group.id}
                  group={group}
                  info={partInfo[group.id]}
                  active={activeGroup === group.id}
                  onClick={() => jumpToGroup(group.id)}
                />
              ))}
            </div>
          </section>

          {tab === 'plugs' && (
            <>
              {hasVinAlert && (
                <div className="guide-callout guide-callout--warn">
                  <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-amberGold-500" />
                  <div>
                    <b>Нужна сверка по VIN.</b> На этой серии завод ставил разные свечи в зависимости
                    от года и комплектации.
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                  <div className="spec-block spec-block--accent">
                    <div className="flex items-center justify-between gap-2">
                      <span className="spec-block-title">
                        <ShieldCheck className="h-3.5 w-3.5 text-amberGold-500" /> Заводской артикул
                      </span>
                      <button
                        type="button"
                        onClick={() => copy(oem, 'OEM')}
                        className="flex items-center gap-1 text-[12px] text-[color:var(--text-muted)] transition-colors hover:text-amberGold-500 cursor-pointer"
                      >
                        <Copy className="h-3 w-3" /> Копировать
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {splitPills(oem).slice(0, 5).map((part) => (
                        <Article key={part} value={part} label="OEM" onCopied={copy} />
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="spec-block">
                      <span className="spec-block-title">NGK</span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {splitPills(car.ngk).map((part) => (
                          <Article key={part} value={part} label="NGK" onCopied={copy} />
                        ))}
                      </div>
                    </div>
                    <div className="spec-block">
                      <span className="spec-block-title">Denso</span>
                      <div className="mt-2 flex flex-col gap-2.5">
                        {parseDensoGroups(car.denso).map((group, groupIndex) => (
                          <div key={`${group.label || 'denso'}-${groupIndex}`} className="flex flex-col gap-1">
                            {group.label && (
                              <span className="font-sans text-[11px] font-semibold leading-snug text-[color:var(--text-muted)]">
                                {group.label}
                              </span>
                            )}
                            <div className="flex flex-wrap gap-1.5">
                              {group.plugs.map((part, partIndex) => (
                                <Article
                                  key={`${part}-${partIndex}`}
                                  value={part}
                                  label="Denso"
                                  onCopied={copy}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="spec-block">
                    <span className="spec-block-title">Bosch / ЭЗ / Brisk</span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {splitPills(car.bosch).map((part) => (
                        <Article key={part} value={part} label="Аналог" onCopied={copy} />
                      ))}
                    </div>
                  </div>
                </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <div className="spec-block">
                  <span className="spec-block-title">Геометрия и зазор</span>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {threadSpecs.map((row) => (
                      <Field key={row.label} label={row.label} value={row.value} />
                    ))}
                  </div>
                </div>

                <div className="spec-block">
                  <span className="spec-block-title">Интервалы замены</span>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Штатный режим" value={car.intervalNormal} />
                    <Field label="ХМАО, −40 °C" value={car.intervalWinter} />
                  </div>
                </div>
              </div>

              <p className="text-[12px] leading-relaxed text-[color:var(--text-muted)]">
                Устройство свечи, признаки износа и проверка коробок по артикулу — в разделе «Обучение».
              </p>
            </>
          )}

          {tab === 'timing' && (
            <>
              <div className="spec-block spec-block--accent">
                <span className="spec-block-title">Привод ГРМ · {drive.label}</span>
                <p className="mt-2 break-words font-sans text-[13px] font-semibold leading-relaxed text-[color:var(--text-primary)]">
                  {info.timing.primary}
                </p>
                {info.timing.secondary && (
                  <p className="mt-2 break-words font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">
                    {info.timing.secondary}
                  </p>
                )}
              </div>

              {drive.type === 'chain' ? (
                <ChainDiagram timingText={car.timing} />
              ) : drive.type === 'unknown' ? (
                <div className="guide-callout">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                  <div>Тип привода ГРМ (ремень или цепь) для этой конфигурации уточняется по VIN.</div>
                </div>
              ) : drive.type === 'gear' || drive.type === 'none' ? (
                <div className="guide-callout">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                  <div>{drive.type === 'none' ? 'У этого автомобиля нет привода ГРМ.' : 'Привод шестерённый: ремень и цепь не применяются.'}</div>
                </div>
              ) : (
                <TimingBeltDiagram timingText={car.timing} />
              )}

              <div className="spec-block">
                <span className="spec-block-title">Регламент</span>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[13.5px] text-[color:var(--text-secondary)]">
                  <li>
                    {drive.type === 'chain'
                      ? 'Осмотр цепи — каждые 60–90 тыс. км, по регламенту.'
                      : drive.type === 'unknown'
                        ? 'Тип привода и интервал замены уточняйте по VIN и регламенту ТО.'
                        : 'Ремень ГРМ — 60–90 тыс. км или 5 лет.'}
                  </li>
                  <li>Ролики и помпа меняются вместе с ремнём (для цепного привода — натяжитель и башмак).</li>
                  <li>После замены проверьте метки и натяжение.</li>
                </ul>
              </div>
            </>
          )}

          {tab === 'drive' && (
            <>
              <div className="spec-block spec-block--accent">
                <span className="spec-block-title">Ремни · ГРМ и навесные</span>
                <p className="mt-2 break-words font-sans text-[13px] font-semibold leading-relaxed text-[color:var(--text-primary)]">
                  {info.belts.primary}
                </p>
                {info.belts.secondary && (
                  <p className="mt-2 break-words font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">
                    {info.belts.secondary}
                  </p>
                )}
              </div>

              {isClassicV ? <ClassicVBeltDiagram beltsText={car.belts} /> : <PolyVRibDiagram beltsText={car.belts} />}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="spec-block">
                  <span className="spec-block-title">Ролики ГРМ</span>
                  <p className="mt-2 text-[13.5px] font-semibold text-[color:var(--text-primary)]">{info.rollers.primary}</p>
                  {info.rollers.secondary && (
                    <p className="mt-1 break-words font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">
                      {info.rollers.secondary}
                    </p>
                  )}
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.rollers.note}</p>
                  <PartStatus status={info.rollers.status} />
                </div>
                <div className="spec-block">
                  <span className="spec-block-title">Ролики навесного</span>
                  <p className="mt-2 text-[13.5px] font-semibold text-[color:var(--text-primary)]">
                    {info.rollers.accessoryPrimary || 'Натяжной ролик приводного ремня'}
                  </p>
                  {info.rollers.accessorySecondary && (
                    <p className="mt-1 break-words font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">
                      {info.rollers.accessorySecondary}
                    </p>
                  )}
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">
                    {info.rollers.accessoryNote}
                  </p>
                  <PartStatus status={info.rollers.accessoryStatus} />
                </div>
              </div>
            </>
          )}

          {tab === 'ignition' && (
            <>
              <div className="guide-callout">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                <div>
                  Системы зажигания различаются: где-то стоят индивидуальные катушки, где-то — модуль с
                  высоковольтными проводами. Ниже — что применяется на этом двигателе.
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="spec-block">
                  <span className="spec-block-title">
                    <Zap className="h-3.5 w-3.5 text-amberGold-500" /> Катушки зажигания
                  </span>
                  <p className="mt-2 text-[13px] font-semibold text-[color:var(--text-primary)]">{info.coils.primary}</p>
                  {info.coils.secondary && (
                    <p className="mt-1 break-words font-sans text-[12.5px] text-[color:var(--text-secondary)]">
                      {info.coils.secondary}
                    </p>
                  )}
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.coils.note}</p>
                  <PartStatus status={info.coils.status} />
                </div>

                <div className="spec-block">
                  <span className="spec-block-title">
                    <Cable className="h-3.5 w-3.5 text-frost-400" /> Бронепровода
                  </span>
                  <p className="mt-2 text-[13px] font-semibold text-[color:var(--text-primary)]">{info.wires.primary}</p>
                  {info.wires.secondary && (
                    <p className="mt-1 break-words font-sans text-[12.5px] text-[color:var(--text-secondary)]">
                      {info.wires.secondary}
                    </p>
                  )}
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.wires.note}</p>
                  <PartStatus status={info.wires.status} />
                </div>

                <div className="spec-block">
                  <span className="spec-block-title">
                    <Zap className="h-3.5 w-3.5 text-amberGold-500" /> Модуль зажигания
                  </span>
                  <p className="mt-2 text-[13px] font-semibold text-[color:var(--text-primary)]">{info.modules.primary}</p>
                  {info.modules.secondary && (
                    <p className="mt-1 break-words font-sans text-[12.5px] text-[color:var(--text-secondary)]">
                      {info.modules.secondary}
                    </p>
                  )}
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.modules.note}</p>
                  <PartStatus status={info.modules.status} />
                </div>
              </div>

              <div className="spec-block">
                <span className="spec-block-title">Когда проверять</span>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[13.5px] text-[color:var(--text-secondary)]">
                  <li>Троит на холодную или после мойки двигателя.</li>
                  <li>Трещины и белые дорожки на корпусе катушки.</li>
                  <li>Провода дубеют, наконечники окислены.</li>
                  <li>Ошибка пропусков в одном цилиндре.</li>
                </ul>
              </div>
            </>
          )}

          {tab === 'wipers' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="spec-block spec-block--accent">
                  <span className="spec-block-title">Передние щётки</span>
                  <p className="mt-2 font-sans text-lg font-black text-[color:var(--text-primary)]">{info.wipers.primary}</p>
                  {info.wipers.secondary && (
                    <p className="mt-1 text-[13px] text-[color:var(--text-secondary)]">{info.wipers.secondary}</p>
                  )}
                </div>
                <div className="spec-block">
                  <span className="spec-block-title">Крепление</span>
                  <p className="mt-2 text-[13.5px] font-semibold text-[color:var(--text-primary)]">{wipers.mount}</p>
                  {mount && (
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{mount.title || mount.name || 'Тип определён по базе'}</p>
                  )}
                </div>
              </div>

              <div className="spec-block">
                <span className="spec-block-title">Полная строка базы</span>
                <p className="mt-2 break-words font-sans text-[12.5px] leading-relaxed text-[color:var(--text-secondary)]">{car.wipers || '—'}</p>
              </div>

              <div className="guide-callout">
                <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                <div>
                  Для ХМАО берите зимние щётки в чехле: они не примерзают и не скрипят на −40 °C.
                  Меняйте раз в год, до морозов.
                </div>
              </div>
            </>
          )}

          {tab === 'kits' && (
            <>
              <div className="spec-block spec-block--accent">
                <span className="spec-block-title">
                  <Package className="h-3.5 w-3.5 text-amberGold-500" /> Готовые наборы
                </span>
                <p className="mt-2 text-[13px] leading-relaxed text-[color:var(--text-secondary)]">
                  Собраны из позиций этой карточки. Комплект дешевле и не требует искать каждую деталь.
                </p>
              </div>

              <div className="kits-grid">
                {kits.map((kit, i) => (
                  <div key={kit.id} className="spec-block flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[13px] font-bold text-[color:var(--text-primary)]">{kit.title}</div>
                        <div className="mt-0.5 font-sans text-[11px] uppercase tracking-wider text-[color:var(--text-muted)]">{kit.note}</div>
                      </div>
                      <span className="kit-num">{i + 1}</span>
                    </div>
                    <ul className="mt-2 space-y-1">
                      {kit.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-[13px] text-[color:var(--text-secondary)]">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => copy(`${kit.title}\n${kit.items.join('\n')}`, 'Комплект')}
                      className="mt-auto flex items-center gap-1 pt-3 text-[12px] font-semibold text-amberGold-500 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" /> Скопировать состав
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <footer className="car-foot">
          <span className="car-foot-hint">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Данные справочные — сверяйте артикулы по VIN
          </span>
          <div className="car-foot-actions">
            <button
              type="button"
              onClick={() => onToggleGarage?.(car)}
              aria-pressed={isInGarage}
              className={`car-act${isInGarage ? ' is-on' : ''}`}
              title={isInGarage ? 'Убрать из гаража' : 'Добавить в гараж'}
              aria-label={isInGarage ? 'Убрать из гаража' : 'Добавить в гараж'}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isInGarage ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isInGarage ? 'В гараже' : 'В гараж'}</span>
            </button>
            <button
              type="button"
              onClick={copyForClient}
              className="car-act car-act--primary"
              title="Скопировать сводку для клиента"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Клиенту</span>
            </button>
            <button
              type="button"
              onClick={printSpec}
              className="car-act car-act--icon"
              title="Печать"
              aria-label="Печать"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="car-foot-sep" aria-hidden="true" />
            <button type="button" onClick={onClose} className="car-act car-act--done" title="Закрыть (Esc)">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Готово</span>
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
