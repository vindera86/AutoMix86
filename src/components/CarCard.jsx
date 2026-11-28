import React, { useState } from 'react';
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
import { formatCarTitle } from '../utils/smartSearch';

const CARD_TABS = [
  { id: 'plugs', label: 'Свечи', icon: Flame },
  { id: 'timing', label: 'ГРМ', icon: Settings },
  { id: 'winter', label: 'Зима', icon: Snowflake },
  { id: 'wipers', label: 'Щётки', icon: Wind },
];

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

  const timingLower = (car.timing || '').toLowerCase();
  const isChain = timingLower.includes('цепь');
  const isGear = timingLower.includes('шестерн');
  const driveBadge = isChain ? 'Цепь ГРМ' : isGear ? 'Шестерня ГРМ' : 'Ремень ГРМ';
  const driveBadgeClass = isChain
    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
    : isGear
      ? 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/20'
      : 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';

  const cleanTitle = formatCarTitle(car);
  const displayedNgk = pickMatchingPart(car.ngk, searchQuery);
  const displayedDenso = pickMatchingPart(car.denso, searchQuery);
  const timingShort = car.timing ? car.timing.split('|')[0].trim() : '—';
  const beltsShort = car.belts ? car.belts.split('|')[0].trim() : '—';
  const wipersShort = car.wipers ? car.wipers.split('|')[0].replace(/^Передние:\s*/i, '').trim() : '—';
  const threadShort = car.thread
    ? car.thread.replace(/^Резьба\s+/i, '').split(',').slice(0, 3).join(', ').trim()
    : '—';

  return (
    <article
      className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-slate-200 dark:border-white/10 hover:border-amberGold-500/50 dark:hover:border-amberGold-500/40 relative group overflow-hidden transition-[transform,border-color,box-shadow] duration-200 shadow-sm hover:shadow-md"
    >
      <div>
        {/* Top Row: Brand, Years, Timing Badge, Compare */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-amberGold-500/15 text-amberGold-700 dark:text-amberGold-400 border border-amberGold-500/30 font-mono">
              {highlightMatch(car.brand, searchQuery)}
            </span>
            <span className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/5">
              {car.years || 'Года не указ.'}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${driveBadgeClass}`}>
              {driveBadge}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(car);
            }}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isCompared
                ? 'bg-amberGold-500 text-slate-950 border-amberGold-400 shadow-glow-amber'
                : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10'
            }`}
            title={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Model Title (no duplicated brand/family) */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug mb-1.5 group-hover:text-amberGold-600 dark:group-hover:text-amberGold-300 transition-colors">
          {highlightMatch(cleanTitle, searchQuery)}
        </h3>

        {/* Engine Spec */}
        <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium mb-3 bg-slate-100/90 dark:bg-slate-900/60 px-2.5 py-2 rounded-xl border border-slate-200/80 dark:border-white/5">
          <Wrench className="w-3.5 h-3.5 text-amberGold-600 dark:text-amberGold-400 shrink-0" />
          <span className="truncate">{highlightMatch(car.engine, searchQuery)}</span>
        </div>

        {/* Interactive Liquid Glass Tabs inside the card */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0b162a]/80 border border-slate-300/80 dark:border-[#60a5fa]/20 mb-3">
          {CARD_TABS.map((t) => {
            const Icon = t.icon;
            const active = cardTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardTab(t.id)}
                className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1e3a6d] text-slate-900 dark:text-[#e0f2fe] shadow-sm border border-white dark:border-[#93c5fd]/40'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="min-h-[96px] rounded-xl bg-slate-50/90 dark:bg-black/30 border border-slate-200/90 dark:border-white/10 p-3 mb-3.5 text-xs flex flex-col justify-center">
          {cardTab === 'plugs' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">NGK:</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono font-bold text-slate-900 dark:text-white truncate">
                    {displayedNgk ? highlightMatch(displayedNgk, searchQuery) : '—'}
                  </span>
                  {displayedNgk && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyText(displayedNgk, 'NGK артикул скопирован!');
                      }}
                      className="p-1 text-slate-400 hover:text-amberGold-600 dark:hover:text-amberGold-400 transition-colors cursor-pointer shrink-0"
                      title="Скопировать NGK"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">Denso:</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {displayedDenso ? highlightMatch(displayedDenso, searchQuery) : '—'}
                  </span>
                  {displayedDenso && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyText(displayedDenso, 'Denso артикул скопирован!');
                      }}
                      className="p-1 text-slate-400 hover:text-amberGold-600 dark:hover:text-amberGold-400 transition-colors cursor-pointer shrink-0"
                      title="Скопировать Denso"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-200/80 dark:border-white/5 text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                {threadShort}
              </div>
            </div>
          )}

          {cardTab === 'timing' && (
            <div className="space-y-1.5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-700 dark:text-frost-300 font-bold block">
                  Привод ГРМ
                </span>
                <p className="font-mono text-slate-900 dark:text-white leading-snug line-clamp-2">
                  {timingShort}
                </p>
              </div>
              <div className="pt-1.5 border-t border-slate-200/80 dark:border-white/5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
                  Приводной ремень
                </span>
                <p className="font-mono text-slate-700 dark:text-slate-300 truncate">
                  {beltsShort}
                </p>
              </div>
            </div>
          )}

          {cardTab === 'winter' && (
            <div className="space-y-1.5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-700 dark:text-frost-300 font-bold block">
                  Зима ХМАО (-40 °C)
                </span>
                <p className="font-mono text-slate-900 dark:text-frost-200 leading-snug line-clamp-2">
                  {car.intervalWinter || car.intervalNormal || '—'}
                </p>
              </div>
              {car.intervalNormal && (
                <div className="pt-1.5 border-t border-slate-200/80 dark:border-white/5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
                    Штатный регламент
                  </span>
                  <p className="font-mono text-slate-700 dark:text-slate-300 truncate">
                    {car.intervalNormal}
                  </p>
                </div>
              )}
            </div>
          )}

          {cardTab === 'wipers' && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold block">
                Щётки и крепление
              </span>
              <p className="font-mono text-slate-900 dark:text-white leading-snug line-clamp-3">
                {car.wipers || wipersShort}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono font-medium">
          № {car.id}
        </span>

        <button
          type="button"
          onClick={() => onSelectCar(car, cardTab)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-b from-amberGold-400 to-amberGold-500 text-slate-950 hover:from-amberGold-300 hover:to-amberGold-400 border border-amberGold-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_-3px_rgba(245,158,11,0.35)] active:scale-[0.97] transition-all cursor-pointer"
        >
          <span>Техкарта</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
});
