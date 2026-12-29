import React from 'react';
import { Flame, Settings, Wind, Snowflake, MessageSquare, ChevronRight } from 'lucide-react';
import { formatCarTitle } from '../utils/smartSearch';
import { splitTopLevel } from '../utils/plugText';

/**
 * Один точный результат: вместо сетки из одной карточки — сводка.
 * Каждая плитка открывает свой раздел техкарты, отдельной кнопки
 * «полная техкарта» нет: это был дубль того же действия.
 */
export default function QuickResultBanner({ car, winterMode, onOpenModal, onCopyClient }) {
  if (!car) return null;

  const fullTitle = formatCarTitle(car, { includeBrand: true });
  const firstNgk = car.ngk ? car.ngk.split('/')[0].trim() : '—';
  const firstDenso = car.denso ? splitTopLevel(car.denso, '/|')[0] || '—' : '—';
  const timingShort = car.timing ? car.timing.split('|')[0].trim() : '—';
  const wipersShort = car.wipers ? car.wipers.split('|')[0].trim() : '—';

  const handleCopy = () => {
    const msg = [
      `${fullTitle} (${car.years})`,
      `Двигатель: ${car.engine}`,
      `Свечи NGK: ${firstNgk} | Denso: ${firstDenso}`,
      `ГРМ: ${timingShort}`,
      `Дворники: ${wipersShort}`,
      winterMode && car.intervalWinter ? `Зима −40 °C: ${car.intervalWinter}` : null,
      '— NV86 AutoMix',
    ]
      .filter(Boolean)
      .join('\n');
    onCopyClient(msg, 'Сводка для клиента скопирована');
  };

  const tiles = [
    {
      id: 'plugs',
      icon: Flame,
      title: 'Свечи',
      value: `NGK ${firstNgk}`,
      extra: `Denso ${firstDenso}`,
      accent: 'amber',
    },
    {
      id: 'timing',
      icon: Settings,
      title: 'ГРМ и ремни',
      value: timingShort,
      accent: 'amber',
    },
    {
      id: 'wipers',
      icon: Wind,
      title: 'Дворники',
      value: wipersShort,
      accent: 'steel',
    },
    {
      id: 'plugs',
      icon: Snowflake,
      title: winterMode ? 'Зима −40 °C' : 'Штатная замена',
      value: winterMode ? car.intervalWinter || car.intervalNormal : car.intervalNormal || car.intervalWinter,
      accent: 'frost',
    },
  ];

  return (
    <section className="glass-panel mb-6 rounded-2xl border border-amberGold-500/35 p-4 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3 border-b border-[color:var(--border-color)] pb-3">
        <div className="min-w-0">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-amberGold-500" aria-hidden="true" />
            Точное совпадение
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold leading-tight text-[color:var(--text-primary)] sm:text-xl">
            {fullTitle}
            <span className="ml-2 font-sans text-xs font-normal text-[color:var(--text-muted)]">({car.years})</span>
          </h3>
          <p className="mt-0.5 font-sans text-[12.5px] text-[color:var(--text-muted)]">{car.engine}</p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-xl border border-frost-400/35 bg-frost-500/12 px-3 py-2 text-xs font-semibold text-frost-300 transition-colors hover:bg-frost-500/20 cursor-pointer"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Для клиента
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.title}
              type="button"
              onClick={() => onOpenModal(car, tile.id)}
              className="group flex flex-col gap-1 rounded-xl border border-[color:var(--border-card)] bg-[color:var(--bg-input)] p-3 text-left transition-colors hover:border-amberGold-500/50 hover:bg-[color:var(--bg-card-hover)] cursor-pointer"
            >
              <span className="flex items-center gap-1.5 text-[12px] font-bold text-[color:var(--text-secondary)]">
                <Icon
                  className={`h-3.5 w-3.5 ${tile.accent === 'frost' ? 'text-frost-400' : 'text-amberGold-500'}`}
                />
                {tile.title}
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-[color:var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="line-clamp-2 font-sans text-[12.5px] font-semibold leading-snug text-[color:var(--text-primary)]">
                {tile.value}
              </span>
              {tile.extra && (
                <span className="truncate font-sans text-[11.5px] text-[color:var(--text-muted)]">{tile.extra}</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
