import React from 'react';
import {
  FileSearch,
  Link2,
  ListFilter,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import LiquidTabs from './LiquidTabs';

const QUICK = [
  { id: 'all', label: 'Все' },
  { id: 'chain', label: 'Цепь ГРМ', icon: Link2 },
  { id: 'iridium', label: 'Иридий', icon: Sparkles },
  { id: 'vin', label: 'По VIN', icon: FileSearch },
];

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

const configWord = (n) => plural(n, 'конфигурация', 'конфигурации', 'конфигураций');

/**
 * Компактная панель результатов под подборщиком: счётчик, быстрые фильтры
 * и сброс. Сам пошаговый выбор автомобиля живёт в VehiclePicker.
 */
export default React.memo(function FilterBar({
  activeQuickFilter,
  setActiveQuickFilter,
  filteredCount = 0,
  totalCars = 0,
  hasActiveFilters = false,
  resetFilters,
}) {
  return (
    <div className="catalog-bar glass-panel">
      <div className="catalog-bar-main">
        <div className="catalog-bar-title">
          <span className="catalog-bar-icon" aria-hidden="true">
            <ListFilter className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="catalog-bar-heading">Конфигурации</h2>
            <p className="catalog-bar-sub">
              Найдено <strong className="catalog-bar-count">{filteredCount}</strong> из{' '}
              {totalCars} · работает офлайн
            </p>
          </div>
        </div>

        <div className="catalog-bar-quick">
          <span className="catalog-bar-label">Быстрый фильтр</span>
          <LiquidTabs
            items={QUICK}
            value={activeQuickFilter}
            onChange={(id) => setActiveQuickFilter(id)}
            ariaLabel="Быстрый фильтр"
            size="sm"
          />
        </div>

        <div className="catalog-bar-side">
          <span className="catalog-bar-badge">
            {filteredCount} {configWord(filteredCount)}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="catalog-bar-reset"
              title="Сбросить фильтры"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Сбросить</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
