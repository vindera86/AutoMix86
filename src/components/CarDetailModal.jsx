import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import {
  X,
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
} from 'lucide-react';
import { detectMountType } from './WiperMountIcons';
import { TimingBeltDiagram, PolyVRibDiagram, ClassicVBeltDiagram, ChainDiagram } from './BeltDiagrams';
import LiquidTabs from './LiquidTabs';
import { formatCarTitle, getTimingBadge, parseSparkThreadSpecs, parseWipersSpecs } from '../utils/smartSearch';
import { getPartInfo, getKits, cleanOem } from '../utils/parts';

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
  { id: 'ignition', label: 'Катушки и провода', icon: Zap },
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
      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--text-muted)]">
        {label}
      </span>
      <span className="break-words text-[13.5px] leading-snug text-[color:var(--text-primary)]">{value}</span>
    </div>
  );
}

/** Иридиевые артикулы: код серии (EIX, IK, IQ, ILKAR, IXEH, XU22, IW) или подпись «иридий». */
const IRIDIUM_CODE = /\bI[KQZ]\d|EIX|ILKAR|IXEH|XU22|IW\d/;

function iridiumParts(text = '') {
  return splitPills(text).filter((part) => IRIDIUM_CODE.test(part) || /ириди|iridium/i.test(part));
}

function articleOnly(text = '') {
  return String(text).replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

function splitPills(text = '') {
  return String(text)
    .split(/\s*[\/|]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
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

export default function CarDetailModal({ car, initialTab = 'plugs', onClose, onCopyText, winterMode }) {
  const dialogRef = useRef(null);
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
    if (car && !dialog.open) dialog.showModal();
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

  const iridiumNgk = iridiumParts(car.ngk);
  const iridiumDenso = iridiumParts(car.denso);
  const hasIridium = iridiumNgk.length > 0 || iridiumDenso.length > 0;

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
      className="m-auto w-[96vw] max-w-4xl rounded-2xl border-0 bg-transparent p-0 text-[color:var(--text-primary)] backdrop:bg-black/78 focus:outline-none"
    >
      {createPortal(<PrintSpec car={car} oem={oem} />, document.body)}
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md border border-amberGold-500/40 bg-amberGold-500/12 px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-amberGold-400">
                  {car.brand}
                </span>
                <span className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-2 py-0.5 font-sans text-[11px] text-[color:var(--text-secondary)]">
                  {car.years}
                </span>
                <span className="font-sans text-[11px] text-[color:var(--text-muted)]">№ {car.id}</span>
              </div>

              <h2 id="car-dialog-title" className="sheet-title">
                {formatCarTitle(car)}
              </h2>

              <p className="mt-1 flex items-start gap-1.5 font-sans text-[12.5px] text-[color:var(--text-muted)]">
                <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amberGold-500" />
                <span>{car.engine}</span>
              </p>

              {hasMultiEngine && (
                <p className="mt-1.5 flex max-w-xl items-start gap-1.5 text-[12px] leading-relaxed text-amberGold-300">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Запись охватывает моторы {engineVariants.join(' / ')} л. Артикулы могут отличаться — сверьте по VIN.
                  </span>
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={copyForClient}
                className="btn-primary !px-3 !py-2 !text-xs"
                title="Скопировать сводку для клиента"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Клиенту</span>
              </button>
              <button
                type="button"
                onClick={printSpec}
                className="grid h-9 w-9 place-items-center rounded-xl border border-[color:var(--border-color)] text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                title="Печать"
                aria-label="Печать"
              >
                <Printer className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-xl border border-[color:var(--border-color)] text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                title="Закрыть (Esc)"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="sheet-tabs">
          <LiquidTabs items={TABS} value={tab} onChange={setTab} ariaLabel="Разделы техкарты" size="sm" />
        </div>

        <div ref={bodyRef} className="sheet-body">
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
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {splitPills(car.denso).map((part) => (
                      <Article key={part} value={part} label="Denso" onCopied={copy} />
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

              <div className="spec-block">
                <span className="spec-block-title">{hasIridium ? 'Коробки иридиевых серий' : 'Как проверить коробку'}</span>

                {hasIridium && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {iridiumNgk.length > 0 && (
                      <figure className="guide-figure">
                        <img
                          src="assets/guide/ngk-box.webp"
                          alt="Коробки свечей NGK иридиевой серии Iridium IX"
                          loading="lazy"
                          decoding="async"
                          style={{ aspectRatio: '3 / 2' }}
                        />
                        <figcaption>
                          <span>Серия NGK Iridium IX. Иридий NGK здесь: {iridiumNgk.map(articleOnly).join(', ')}.</span>
                          <span className="guide-credit">Фото: kemeko1971 / Flickr · CC BY 2.0</span>
                        </figcaption>
                      </figure>
                    )}
                    {iridiumDenso.length > 0 && (
                      <figure className="guide-figure">
                        <img
                          src="assets/guide/denso-box.webp"
                          alt="Коробка свечей Denso иридиевой серии Iridium Power"
                          loading="lazy"
                          decoding="async"
                          style={{ aspectRatio: '3 / 2' }}
                        />
                        <figcaption>
                          <span>Серия Denso Iridium Power. Иридий Denso здесь: {iridiumDenso.map(articleOnly).join(', ')}.</span>
                          <span className="guide-credit">Фото: Laineema / Flickr · CC BY 2.0</span>
                        </figcaption>
                      </figure>
                    )}
                  </div>
                )}

                <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-[color:var(--text-secondary)]">
                  <li>Артикул печатают на коробке. Сверьте его с артикулом выше — буква в букву.</li>
                  <li>Никель и иридий одного бренда идут в разных коробках и под разными артикулами.</li>
                  <li>Если буквы в артикуле другие — это другая свеча или подделка.</li>
                </ul>
                {hasIridium ? (
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">
                    На снимках — Iridium IX и Iridium Power. Другие иридиевые серии, например Laser Iridium
                    или Iridium Tough, идут в других коробках.
                  </p>
                ) : (
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">
                    В этой карточке иридиевых артикулов нет. Как выглядят коробки NGK и Denso — во вкладке
                    «Виды» в разделе «Обучение».
                  </p>
                )}
              </div>

              <div className="spec-block">
                <span className="spec-block-title">Геометрия и зазор</span>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                  <li>{drive.type === 'chain' ? 'Осмотр цепи — каждые 60–90 тыс. км, по регламенту.' : 'Ремень ГРМ — 60–90 тыс. км или 5 лет.'}</li>
                  <li>Ролики и помпа меняются вместе с ремнём.</li>
                  <li>После замены проверьте метки и натяжение.</li>
                </ul>
              </div>
            </>
          )}

          {tab === 'drive' && (
            <>
              <div className="spec-block spec-block--accent">
                <span className="spec-block-title">Навесные ремни</span>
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
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.rollers.note}</p>
                </div>
                <div className="spec-block">
                  <span className="spec-block-title">Ролики навесного</span>
                  <p className="mt-2 text-[13.5px] font-semibold text-[color:var(--text-primary)]">Натяжной ролик приводного ремня</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">
                    Подбирается по артикулу ремня. При свисте на холодную проверьте первым.
                  </p>
                </div>
              </div>
            </>
          )}

          {tab === 'ignition' && (
            <>
              <div className="guide-callout">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-frost-400" />
                <div>
                  Артикул катушек и бронепроводов зависит от комплектации. Ниже — тип узла и двигатель.
                  Точный номер даст подбор по VIN.
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="spec-block">
                  <span className="spec-block-title">
                    <Zap className="h-3.5 w-3.5 text-amberGold-500" /> Катушки зажигания
                  </span>
                  <p className="mt-2 text-[13px] font-semibold text-[color:var(--text-primary)]">{info.coils.primary}</p>
                  <p className="mt-1 break-words font-sans text-[12.5px] text-[color:var(--text-secondary)]">{info.coils.secondary}</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.coils.note}</p>
                  <span className="mt-2 inline-flex rounded-md border border-frost-400/35 bg-frost-500/10 px-2 py-0.5 font-sans text-[11px] font-bold text-frost-300">
                    по VIN
                  </span>
                </div>

                <div className="spec-block">
                  <span className="spec-block-title">
                    <Cable className="h-3.5 w-3.5 text-frost-400" /> Бронепровода
                  </span>
                  <p className="mt-2 text-[13px] font-semibold text-[color:var(--text-primary)]">{info.wires.primary}</p>
                  <p className="mt-1 break-words font-sans text-[12.5px] text-[color:var(--text-secondary)]">{info.wires.secondary}</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--text-muted)]">{info.wires.note}</p>
                  <span className="mt-2 inline-flex rounded-md border border-frost-400/35 bg-frost-500/10 px-2 py-0.5 font-sans text-[11px] font-bold text-frost-300">
                    по VIN
                  </span>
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

              {kits.map((kit, i) => (
                <div key={kit.id} className="spec-block">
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
                    className="mt-2 flex items-center gap-1 text-[12px] font-semibold text-amberGold-500 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Скопировать состав
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
