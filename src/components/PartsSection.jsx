import React, { useMemo } from 'react';
import {
  Flame,
  Cog,
  CircleDot,
  Disc3,
  Zap,
  Cable,
  Wind,
  Package,
  Info,
} from 'lucide-react';
import { PART_GROUPS, countCarsForGroup } from '../utils/parts';

const ICONS = {
  flame: Flame,
  cog: Cog,
  belt: CircleDot,
  roller: Disc3,
  bolt: Zap,
  wire: Cable,
  wiper: Wind,
  kit: Package,
};

/**
 * Девять направлений каталога. Плитка выбирает группу: каталог
 * фильтруется, карточки открываются на нужной вкладке.
 */
export default function PartsSection({ cars = [], activePart, onSelectPart }) {
  const counts = useMemo(() => {
    const map = {};
    for (const group of PART_GROUPS) map[group.id] = countCarsForGroup(cars, group.id);
    return map;
  }, [cars]);

  return (
    <section id="parts" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-2 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-amberGold-500" aria-hidden="true" />
            Каталог запчастей
          </span>
          <h2 className="mt-2 text-xl font-black tracking-tight text-[color:var(--text-primary)] sm:text-2xl">
            {PART_GROUPS.length} направлений — по отдельности и комплектами
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[color:var(--text-muted)] sm:text-sm">
          Выберите группу: каталог покажет машины с подходящими данными, а карточка откроется
          на нужном разделе. Комплекты собраны из позиций одной машины.
        </p>
      </div>

      <div className="parts-grid">
        {PART_GROUPS.map((group) => {
          const Icon = ICONS[group.icon] || Package;
          const isActive = activePart === group.id;
          const count = counts[group.id] || 0;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => onSelectPart?.(isActive ? null : group.id)}
              aria-pressed={isActive}
              className={`part-tile ${isActive ? 'is-active' : ''}`}
            >
              <span className="part-tile-icon" data-accent={group.accent} aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <span className="part-tile-title">{group.label}</span>
              <span className="part-tile-hint">{group.hint}</span>
              <span className="part-tile-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] px-3 py-2.5 text-[12px] leading-relaxed text-[color:var(--text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amberGold-500" />
        <span>
          Артикулы свечей, ремней и дворников берутся из базы. Катушки, бронепровода и часть
          роликов зависят от комплектации — их подбирают по VIN. Это указано на каждой карточке.
        </span>
      </div>
    </section>
  );
}
