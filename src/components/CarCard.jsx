import React, { useRef, useState } from 'react';
import {
  Copy,
  ChevronRight,
  Snowflake,
  Wrench,
  Scale,
  Flame,
  Settings,
  Wind
} from 'lucide-react';
import { highlightMatch, pickMatchingPart } from '../utils/highlightMatch';
import {
  formatCarTitle,
  getTimingBadge,
  parseSparkThreadSpecs,
  parseWipersSpecs
} from '../utils/smartSearch';

const CARD_TABS = [
  { id: 'plugs', label: 'Свечи', icon: Flame },
  { id: 'timing', label: 'ГРМ', icon: Settings },
  { id: 'winter', label: 'Зима', icon: Snowflake },
  { id: 'wipers', label: 'Щётки', icon: Wind },
];

/* One line of the spec sheet: label, dotted leader, value. */
function SpecRow({ label, value, strong = false, onCopy, copyTitle }) {
  return (
    <div className="flex items-baseline gap-1.5 font-mono text-[11px] leading-snug">
      <span className="shrink-0 text-slate-500 dark:text-slate-400">{label}</span>
      <span
        aria-hidden="true"
        className="min-w-[8px] flex-1 -translate-y-[3px] border-b border-dotted border-slate-400/45 dark:border-white/20"
      />
      <span
        className={`text-right break-words ${
          strong
            ? 'font-bold text-slate-900 dark:text-white'
            : 'font-semibold text-slate-800 dark:text-slate-200'
        }`}
      >
        {value}
      </span>
      {onCopy && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }}
          className="shrink-0 p-0.5 text-slate-400 hover:text-amberGold-600 dark:hover:text-amberGold-400 transition-colors cursor-pointer"
          title={copyTitle}
        >
          <Copy className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

/* Small uppercase caption above a block of mono text. */
function SpecCaption({ children, tone = 'muted' }) {
  return (
    <span
      className={`mb-0.5 block font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
        tone === 'accent'
          ? 'text-amberGold-700 dark:text-amberGold-300'
          : 'text-slate-500 dark:text-slate-400'
      }`}
    >
      {children}
    </span>
  );
}

export default React.memo(function CarCard({
  car,
  onSelectCar,
  onToggleCompare,
  isCompared,
  winterMode,
  searchQuery = '',
  onCopyText
}) {
  const [cardTab, setCardTab] = useState('plugs');
  const [steeringSide, setSteeringSide] = useState('lhd'); // 'lhd' | 'rhd'
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const pointRef = useRef(null);

  // Pointer-driven specular light + a 3–4° tilt. Mouse only: a touch drag
  // across a card must not leave it tilted. The work is coalesced into one
  // animation frame, so a fast mouse writes the style vars once per frame
  // instead of once per event.
  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointRef.current = { x: e.clientX, y: e.clientY };
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const el = cardRef.current;
      const point = pointRef.current;
      if (!el || !point) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (point.x - rect.left) / rect.width;
      const py = (point.y - rect.top) / rect.height;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--ry', `${((px - 0.5) * 4).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - py) * 3.4).toFixed(2)}deg`);
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    pointRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  };

  const drive = getTimingBadge(car.timing);
  const driveBadgeClass =
    drive.type === 'chain'
      ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
      : drive.type === 'gear'
        ? 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/20'
        : drive.type === 'none'
          ? 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/10 border-slate-300 dark:border-white/15'
          : 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';

  const cleanTitle = formatCarTitle(car);
  const displayedNgk = pickMatchingPart(car.ngk, searchQuery);
  const displayedDenso = pickMatchingPart(car.denso, searchQuery);
  const threadSpecs = parseSparkThreadSpecs(car.thread);
  const wiperSpecs = parseWipersSpecs(car.wipers);

  return (
    <article
      ref={cardRef}
      onClick={() => onSelectCar(car, cardTab)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="glass-card card-retro group h-full flex flex-col overflow-hidden rounded-3xl cursor-pointer"
    >
      {/* Seven-colour spine, the same set as the site rail */}
      <span className="card-retro-stripe" aria-hidden="true" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Head: brand, years, drive type, compare */}
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="rounded-md border border-amberGold-500/40 bg-amberGold-500/12 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-amberGold-700 dark:text-amberGold-300">
              {highlightMatch(car.brand, searchQuery)}
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {car.years || 'Года не указ.'}
            </span>
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${driveBadgeClass}`}>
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
            className={`shrink-0 rounded-lg border p-1.5 transition-colors cursor-pointer ${
              isCompared
                ? 'bg-amberGold-500 text-slate-950 border-amberGold-400 shadow-glow-amber'
                : 'bg-transparent text-slate-400 dark:text-slate-500 hover:text-amberGold-600 dark:hover:text-amberGold-300 border-slate-200 dark:border-white/10 hover:border-amberGold-500/50'
            }`}
            title={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>

        {/* Model title */}
        <h3 className="mb-1 text-base font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white transition-colors group-hover:text-amberGold-600 dark:group-hover:text-amberGold-300 sm:text-lg">
          {highlightMatch(cleanTitle, searchQuery)}
        </h3>

        {/* Engine */}
        <div className="mb-3 flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
          <Wrench className="mt-0.5 h-3 w-3 shrink-0 text-amberGold-600 dark:text-amberGold-400" />
          <span className="leading-snug break-words">{highlightMatch(car.engine, searchQuery)}</span>
        </div>

        {/* Tabs: underlined, like a printed index */}
        <div
          role="tablist"
          aria-label="Разделы техкарты"
          className="mb-3 flex items-center gap-0.5 border-b border-slate-200 dark:border-white/10"
        >
          {CARD_TABS.map((t) => {
            const Icon = t.icon;
            const active = cardTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={(e) => {
                  e.stopPropagation();
                  setCardTab(t.id);
                }}
                className={`relative flex flex-1 items-center justify-center gap-1 rounded-t-md px-1 pb-2 pt-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-amberGold-700 dark:text-amberGold-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{t.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-[linear-gradient(90deg,#E07B39,#D64A3B)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Spec sheet */}
        <div className="mb-3 flex min-h-[150px] flex-1 flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs dark:border-white/10 dark:bg-black/25">
          {cardTab === 'plugs' && (
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <SpecRow
                  label="NGK"
                  value={displayedNgk ? highlightMatch(displayedNgk, searchQuery) : '—'}
                  strong
                  onCopy={
                    displayedNgk
                      ? () => onCopyText(displayedNgk, 'NGK артикул скопирован!')
                      : undefined
                  }
                  copyTitle="Скопировать NGK"
                />
                <SpecRow
                  label="Denso"
                  value={displayedDenso ? highlightMatch(displayedDenso, searchQuery) : '—'}
                  onCopy={
                    displayedDenso
                      ? () => onCopyText(displayedDenso, 'Denso артикул скопирован!')
                      : undefined
                  }
                  copyTitle="Скопировать Denso"
                />
              </div>

              {threadSpecs.length > 0 && (
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-200/80 pt-2 dark:border-white/10">
                  {threadSpecs.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-1 font-mono text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">{row.label}:</span>
                      <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {cardTab === 'timing' && (
            <div className="space-y-2.5">
              <div>
                <SpecCaption tone="accent">Привод ГРМ (размер / OEM)</SpecCaption>
                <p className="font-mono leading-relaxed break-words text-slate-900 dark:text-white">
                  {car.timing || '—'}
                </p>
              </div>
              <div className="border-t border-slate-200/80 pt-2 dark:border-white/10">
                <SpecCaption>Приводной ремень (размер / OEM)</SpecCaption>
                <p className="font-mono leading-relaxed break-words text-slate-800 dark:text-slate-200">
                  {car.belts || '—'}
                </p>
              </div>
            </div>
          )}

          {cardTab === 'winter' && (
            <div className="space-y-2.5">
              <div>
                <SpecCaption tone="accent">Зима ХМАО (-40 °C)</SpecCaption>
                <p className="font-mono leading-relaxed break-words text-slate-900 dark:text-frost-200">
                  {car.intervalWinter || car.intervalNormal || '—'}
                </p>
              </div>
              {car.intervalNormal && (
                <div className="border-t border-slate-200/80 pt-2 dark:border-white/10">
                  <SpecCaption>Штатный регламент</SpecCaption>
                  <p className="font-mono leading-relaxed break-words text-slate-700 dark:text-slate-300">
                    {car.intervalNormal}
                  </p>
                </div>
              )}
            </div>
          )}

          {cardTab === 'wipers' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-1.5 dark:border-white/10">
                <SpecCaption>Расположение руля</SpecCaption>
                <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5 font-mono text-[10px] font-semibold dark:bg-white/10">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSteeringSide('lhd');
                    }}
                    className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer ${
                      steeringSide === 'lhd'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-amberGold-500 dark:text-slate-950'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Левый
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSteeringSide('rhd');
                    }}
                    className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer ${
                      steeringSide === 'rhd'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-amberGold-500 dark:text-slate-950'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Правый
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <SpecRow
                  label={`Водительская (${steeringSide === 'lhd' ? 'слева' : 'справа'})`}
                  value={wiperSpecs.driver}
                  strong
                />
                <SpecRow
                  label={`Пассажирская (${steeringSide === 'lhd' ? 'справа' : 'слева'})`}
                  value={wiperSpecs.passenger}
                />
                {wiperSpecs.rear && <SpecRow label="Задняя" value={wiperSpecs.rear} />}
                <div className="border-t border-slate-200/70 pt-1 dark:border-white/5">
                  <SpecRow label="Крепление" value={wiperSpecs.mount} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 dark:border-white/10 sm:px-5">
        <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
          № {car.id}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectCar(car, cardTab);
          }}
          className="btn-shine flex items-center gap-1.5 rounded-xl border border-amberGold-400 bg-gradient-to-b from-amberGold-400 to-amberGold-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_-3px_rgba(224,123,57,0.45)] transition-all hover:from-amberGold-300 hover:to-amberGold-400 active:scale-[0.97] cursor-pointer"
        >
          <span>Техкарта</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
});
