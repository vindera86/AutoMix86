import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  RotateCcw,
  ChevronDown,
  Car,
  Cpu,
  Calendar,
  Wrench,
  SlidersHorizontal,
  Link2,
  Sparkles,
  FileSearch,
  Check,
  X,
} from 'lucide-react';
import LiquidTabs from './LiquidTabs';

function FilterChip({ label, onClear }) {
  return (
    <span className="inline-flex max-w-[230px] shrink-0 items-center gap-1 rounded-lg border border-amberGold-500/30 bg-amberGold-500/12 py-1 pl-2.5 pr-1 text-xs font-semibold text-amberGold-700 dark:text-amberGold-300">
      <span className="truncate" title={label}>{label}</span>
      <button
        type="button"
        onClick={onClear}
        aria-label={`Убрать фильтр: ${label}`}
        className="rounded-md p-0.5 transition-colors hover:bg-amberGold-500/25 cursor-pointer"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

const QUICK = [
  { id: 'all', label: 'Все' },
  { id: 'chain', label: 'Цепь ГРМ', icon: Link2 },
  { id: 'iridium', label: 'Иридий', icon: Sparkles },
  { id: 'vin', label: 'По VIN', icon: FileSearch },
];

const STEP_ICONS = { brand: Car, family: Cpu, engine: Wrench };

export default function FilterBar({
  brands,
  families,
  engines,
  selectedBrand,
  setSelectedBrand,
  selectedFamily,
  setSelectedFamily,
  selectedEngine,
  setSelectedEngine,
  selectedYear,
  setSelectedYear,
  activeQuickFilter,
  setActiveQuickFilter,
  resetFilters,
  filteredCount,
  totalCars,
  hasActiveFilters,
}) {
  const [open, setOpen] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(null);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const groupedBrands = useMemo(() => {
    const sorted = [...brands].sort((a, b) => a.localeCompare(b, 'ru', { sensitivity: 'base' }));
    const groups = [];
    for (const brand of sorted) {
      const letter = brand.charAt(0).toUpperCase();
      if (!groups.length || groups[groups.length - 1].letter !== letter) {
        groups.push({ letter, items: [brand] });
      } else {
        groups[groups.length - 1].items.push(brand);
      }
    }
    return groups;
  }, [brands]);

  const activeCount = [selectedBrand, selectedFamily, selectedEngine, selectedYear].filter(Boolean).length;

  const setYear = (value) => {
    // Дефис сохраняем: иначе набор «2015-2018» склеивался в «20152018».
    // Незавершённый диапазон («2015-») фильтр просто не применяет.
    const cleaned = value
      .replace(/[–—−]/g, '-')
      .replace(/[^\d-]/g, '')
      .replace(/-{2,}/g, '-')
      .slice(0, 9);
    setSelectedYear(cleaned);
  };

  const select = (type, value) => {
    if (type === 'brand') {
      setSelectedBrand(value);
      setSelectedFamily('');
      setSelectedEngine('');
    } else if (type === 'family') {
      setSelectedFamily(value);
      setSelectedEngine('');
    } else {
      setSelectedEngine(value);
    }
    setOpen(null);
  };

  const steps = [
    {
      id: 'brand',
      label: '1. Марка',
      value: selectedBrand,
      placeholder: `Все марки (${brands.length})`,
      disabled: false,
      options: null,
    },
    {
      id: 'family',
      label: '2. Модель',
      value: selectedFamily,
      placeholder: selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели',
      disabled: families.length === 0,
      options: families,
    },
    {
      id: 'engine',
      label: '3. Двигатель',
      value: selectedEngine,
      placeholder: 'Все двигатели',
      disabled: engines.length === 0,
      options: engines,
    },
  ];

  return (
    <div ref={rootRef} className={`glass-panel relative mb-5 rounded-2xl p-3 sm:p-4 ${open ? 'z-30' : ''}`}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--border-color)] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-amberGold-500/16 text-amberGold-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-sm font-bold tracking-wide text-[color:var(--text-primary)]">Подбор по авто</h2>
            <span className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-2 py-0.5 font-sans text-[12px] text-steel-400">
              Найдено <strong className="font-semibold text-amberGold-500">{filteredCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              className="flex items-center gap-1.5 rounded-lg border border-[color:var(--border-color)] bg-[color:var(--bg-card-hover)] px-3 py-1.5 text-xs font-semibold text-[color:var(--text-primary)] transition-colors sm:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {filtersOpen ? 'Скрыть' : 'Фильтры'}
              {activeCount > 0 && (
                <span className="min-w-[16px] rounded-full bg-amberGold-500 px-1 text-center text-[11px] font-bold text-slate-950">
                  {activeCount}
                </span>
              )}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 rounded-lg border border-[color:var(--border-color)] px-3 py-1.5 text-xs font-medium text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Сбросить
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            <span className="shrink-0 font-sans text-[11px] uppercase tracking-wider text-[color:var(--text-muted)]">Выбрано:</span>
            {selectedBrand && (
              <FilterChip label={selectedBrand} onClear={() => select('brand', '')} />
            )}
            {selectedFamily && <FilterChip label={selectedFamily} onClear={() => select('family', '')} />}
            {selectedEngine && <FilterChip label={selectedEngine} onClear={() => select('engine', '')} />}
            {selectedYear && <FilterChip label={`${selectedYear} г.`} onClear={() => setSelectedYear('')} />}
          </div>
        )}

        <div
          id="catalog-filters"
          className={`${filtersOpen ? 'grid' : 'hidden'} grid-cols-1 gap-2.5 sm:grid sm:grid-cols-2 lg:grid-cols-4`}
        >
          {steps.map((step) => {
            const Icon = STEP_ICONS[step.id];
            const isBrand = step.id === 'brand';
            const options = isBrand ? null : step.options || [];
            return (
              <div key={step.id} className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-wider text-[color:var(--text-muted)]">
                  <Icon className="h-3.5 w-3.5 text-amberGold-500" />
                  {step.label}
                </label>
                <div className="relative">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={open === step.id}
                    disabled={step.disabled}
                    onClick={() => setOpen((prev) => (prev === step.id ? null : step.id))}
                    className="glass-input flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 pr-9 text-left text-sm text-[color:var(--text-primary)] transition-colors disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    <span className="truncate">{step.value || step.placeholder}</span>
                    <ChevronDown
                      className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400 transition-transform duration-150 ${
                        open === step.id ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {open === step.id && (
                    <div
                      role="listbox"
                      aria-label={step.label}
                      className="absolute inset-x-0 z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] py-1.5 shadow-2xl"
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={!step.value}
                        onClick={() => select(step.id, '')}
                        className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                          !step.value
                            ? 'bg-amberGold-500/15 font-semibold text-amberGold-600 dark:text-amberGold-300'
                            : 'text-[color:var(--text-primary)] hover:bg-[color:var(--bg-card-hover)]'
                        }`}
                      >
                        <span>{step.placeholder}</span>
                        {!step.value && <Check className="h-4 w-4 shrink-0 text-amberGold-500" />}
                      </button>

                      {isBrand
                        ? groupedBrands.map((group) => (
                            <div key={group.letter}>
                              <div className="flex items-center gap-2 px-3 pb-1 pt-2">
                                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md border border-amberGold-500/25 bg-amberGold-500/12 px-1 font-sans text-[11px] font-bold text-amberGold-500">
                                  {group.letter}
                                </span>
                                <span className="h-px flex-1 bg-[color:var(--border-color)]" />
                              </div>
                              {group.items.map((brand) => (
                                <button
                                  key={brand}
                                  type="button"
                                  role="option"
                                  aria-selected={selectedBrand === brand}
                                  onClick={() => select('brand', brand)}
                                  className={`flex w-full items-center justify-between px-3.5 py-1.5 pl-6 text-left text-sm transition-colors cursor-pointer ${
                                    selectedBrand === brand
                                      ? 'bg-amberGold-500/15 font-semibold text-amberGold-600 dark:text-amberGold-300'
                                      : 'text-[color:var(--text-primary)] hover:bg-[color:var(--bg-card-hover)]'
                                  }`}
                                >
                                  <span className="truncate">{brand}</span>
                                  {selectedBrand === brand && <Check className="h-4 w-4 shrink-0 text-amberGold-500" />}
                                </button>
                              ))}
                            </div>
                          ))
                        : options.map((option) => (
                            <button
                              key={option}
                              type="button"
                              role="option"
                              aria-selected={step.value === option}
                              onClick={() => select(step.id, option)}
                              className={`w-full border-t border-[color:var(--border-card)] px-3.5 py-2 text-left text-sm leading-snug transition-colors cursor-pointer ${
                                step.value === option
                                  ? 'bg-amberGold-500/15 font-semibold text-amberGold-600 dark:text-amberGold-300'
                                  : 'text-[color:var(--text-primary)] hover:bg-[color:var(--bg-card-hover)]'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-wider text-[color:var(--text-muted)]">
              <Calendar className="h-3.5 w-3.5 text-amberGold-500" />
              4. Год выпуска
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={selectedYear}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2010 или 2010-2015"
                aria-label="Фильтр по году выпуска или диапазону лет"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 pr-9 font-sans text-sm text-[color:var(--text-primary)] placeholder:text-[color:var(--text-muted)] focus:outline-none"
              />
              {selectedYear ? (
                <button
                  type="button"
                  onClick={() => setSelectedYear('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-steel-400 transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                  title="Сбросить год"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-muted)] opacity-60" />
              )}
            </div>
            <span className="text-[11px] leading-tight text-[color:var(--text-muted)]">
              Диапазон: 2010-2015. Учитываются все годы выпуска карточки.
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2.5 border-t border-[color:var(--border-color)] pt-2.5 sm:flex-row sm:items-center">
          <div className="w-full sm:w-auto">
            <LiquidTabs
              items={QUICK}
              value={activeQuickFilter}
              onChange={(id) => setActiveQuickFilter(id)}
              ariaLabel="Быстрый фильтр"
              size="sm"
            />
          </div>

          <div className="hidden shrink-0 items-center gap-2 font-sans text-[12px] text-[color:var(--text-muted)] sm:flex">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500/80" aria-hidden="true" />
            <span>{totalCars} конфигураций · работает офлайн</span>
          </div>
        </div>
      </div>
    </div>
  );
}
