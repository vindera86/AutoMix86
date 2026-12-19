import React, { useState, useEffect, useMemo } from 'react';
import {
  RotateCcw,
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
  Search,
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

const SEARCH_PLACEHOLDER = {
  brand: 'Поиск марки — например, Toyota',
  family: 'Поиск модели — например, Camry',
  engine: 'Поиск двигателя — например, 2ZR или 1.6',
};

const normalize = (value) => String(value).toLowerCase().replace(/ё/g, 'е').trim();

function pickerChipClass(selected, block = false) {
  return [
    'inline-flex min-w-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-[13px] leading-snug transition-colors cursor-pointer',
    block ? 'w-full' : 'max-w-full',
    selected
      ? 'border-amberGold-500/60 bg-amberGold-500/16 font-semibold text-amberGold-600 dark:text-amberGold-300'
      : 'border-[color:var(--border-color)] bg-[color:var(--bg-input)] text-[color:var(--text-primary)] hover:border-amberGold-500/35 hover:bg-[color:var(--bg-card-hover)]',
  ].join(' ');
}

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
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(() => {
    if (selectedEngine || selectedFamily) return 'engine';
    if (selectedBrand) return 'family';
    return 'brand';
  });
  const [queries, setQueries] = useState({ brand: '', family: '', engine: '' });

  // If the current step lost its options (brand/family was cleared from a
  // summary chip), fall back to the nearest usable step.
  useEffect(() => {
    if (brands.length === 0) return; // каталог ещё не загружен
    if (activeStep === 'family' && (!selectedBrand || families.length === 0)) setActiveStep('brand');
    if (activeStep === 'engine' && engines.length === 0) {
      setActiveStep(selectedBrand && families.length > 0 ? 'family' : 'brand');
    }
  }, [activeStep, selectedBrand, families.length, engines.length, brands.length]);

  const sortedBrands = useMemo(
    () => [...brands].sort((a, b) => a.localeCompare(b, 'ru', { sensitivity: 'base' })),
    [brands],
  );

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

  const setQuery = (id, value) => setQueries((prev) => ({ ...prev, [id]: value }));

  const selectBrand = (value) => {
    setSelectedBrand(value);
    setSelectedFamily('');
    setSelectedEngine('');
    setQueries({ brand: '', family: '', engine: '' });
    setActiveStep(value ? 'family' : 'brand');
  };

  const selectFamily = (value) => {
    setSelectedFamily(value);
    setSelectedEngine('');
    setQueries((prev) => ({ ...prev, family: '', engine: '' }));
    if (value) setActiveStep('engine');
  };

  const selectEngine = (value) => {
    setSelectedEngine(value);
    setQueries((prev) => ({ ...prev, engine: '' }));
  };

  const handleReset = () => {
    resetFilters();
    setQueries({ brand: '', family: '', engine: '' });
    setActiveStep('brand');
  };

  const steps = [
    {
      id: 'brand',
      label: '1. Марка',
      icon: Car,
      value: selectedBrand,
      placeholder: `Все марки (${brands.length})`,
      disabled: false,
    },
    {
      id: 'family',
      label: '2. Модель',
      icon: Cpu,
      value: selectedFamily,
      placeholder: selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели',
      disabled: !selectedBrand || families.length === 0,
    },
    {
      id: 'engine',
      label: '3. Двигатель',
      icon: Wrench,
      value: selectedEngine,
      placeholder: 'Все двигатели',
      disabled: engines.length === 0,
    },
    {
      id: 'year',
      label: '4. Год выпуска',
      icon: Calendar,
      value: selectedYear,
      placeholder: 'Любой год',
      disabled: false,
    },
  ];

  const activeQuery = activeStep === 'year' ? '' : queries[activeStep] || '';
  const fullOptions = activeStep === 'brand' ? sortedBrands : activeStep === 'family' ? families : activeStep === 'engine' ? engines : [];
  const visibleOptions = useMemo(() => {
    const q = normalize(activeQuery);
    if (!q) return fullOptions;
    return fullOptions.filter((option) => normalize(option).includes(q));
  }, [fullOptions, activeQuery]);

  const selectOption = (id, value) => {
    if (id === 'brand') selectBrand(value);
    else if (id === 'family') selectFamily(value);
    else if (id === 'engine') selectEngine(value);
  };

  const onTabKeyDown = (e, index) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    for (let n = 1; n <= steps.length; n += 1) {
      const next = steps[(index + dir * n + steps.length * n) % steps.length];
      if (!next.disabled) {
        setActiveStep(next.id);
        document.getElementById(`picker-tab-${next.id}`)?.focus();
        return;
      }
    }
  };

  const currentYear = new Date().getFullYear();
  const yearPresets = [
    { label: `2020–${currentYear}`, value: `2020-${currentYear}` },
    { label: '2010–2020', value: '2010-2020' },
    { label: '2000–2010', value: '2000-2010' },
    { label: '1990–2000', value: '1990-2000' },
  ];

  const selectedForStep = activeStep === 'brand' ? selectedBrand : activeStep === 'family' ? selectedFamily : activeStep === 'engine' ? selectedEngine : '';
  const allLabel = activeStep === 'brand'
    ? `Все марки (${brands.length})`
    : activeStep === 'family'
      ? (selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели')
      : 'Все двигатели';

  return (
    <div className="glass-panel relative mb-5 rounded-2xl p-3 sm:p-4">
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
                onClick={handleReset}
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
              <FilterChip label={selectedBrand} onClear={() => selectBrand('')} />
            )}
            {selectedFamily && <FilterChip label={selectedFamily} onClear={() => selectFamily('')} />}
            {selectedEngine && <FilterChip label={selectedEngine} onClear={() => selectEngine('')} />}
            {selectedYear && <FilterChip label={`${selectedYear} г.`} onClear={() => setSelectedYear('')} />}
          </div>
        )}

        <div id="catalog-filters" className={`${filtersOpen ? 'block' : 'hidden'} sm:block`}>
          <div
            role="tablist"
            aria-label="Шаги подбора автомобиля"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === step.id;
              const shown = step.value || step.placeholder;
              return (
                <button
                  key={step.id}
                  id={`picker-tab-${step.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="picker-panel"
                  disabled={step.disabled}
                  tabIndex={isActive ? 0 : -1}
                  title={step.value || undefined}
                  onClick={() => setActiveStep(step.id)}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                  className={`flex min-w-0 flex-col gap-0.5 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                    isActive
                      ? 'border-amberGold-500/55 bg-amberGold-500/10'
                      : 'border-[color:var(--border-color)] bg-[color:var(--bg-input)] hover:border-amberGold-500/30 hover:bg-[color:var(--bg-card-hover)]'
                  }`}
                >
                  <span
                    className={`flex items-center gap-1.5 font-sans text-[10.5px] font-semibold uppercase tracking-wider ${
                      isActive ? 'text-amberGold-600 dark:text-amberGold-300' : 'text-[color:var(--text-muted)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {step.label}
                  </span>
                  <span
                    className={`flex w-full items-center gap-1.5 text-[13px] ${
                      step.value
                        ? 'font-semibold text-[color:var(--text-primary)]'
                        : 'text-[color:var(--text-muted)]'
                    }`}
                  >
                    <span className="truncate">{shown}</span>
                    {step.value && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="picker-panel"
            role="tabpanel"
            aria-labelledby={`picker-tab-${activeStep}`}
            className="mt-2.5 rounded-xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] p-3"
          >
            {activeStep === 'year' ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <div className="relative w-full sm:max-w-xs">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={selectedYear}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2010 или 2010-2015"
                      aria-label="Фильтр по году выпуска или диапазону лет"
                      className="glass-input w-full rounded-lg px-3 py-2 pr-9 font-sans text-sm text-[color:var(--text-primary)] placeholder:text-[color:var(--text-muted)] focus:outline-none"
                    />
                    {selectedYear ? (
                      <button
                        type="button"
                        onClick={() => setSelectedYear('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-steel-400 transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                        aria-label="Сбросить год"
                        title="Сбросить год"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-muted)] opacity-60" />
                    )}
                  </div>
                  <span className="text-[11.5px] leading-tight text-[color:var(--text-muted)]">
                    Диапазон: 2010-2015. Учитываются все годы выпуска карточки.
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {yearPresets.map((preset) => {
                    const isSelected = selectedYear === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedYear(isSelected ? '' : preset.value)}
                        className={pickerChipClass(isSelected)}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-muted)]" />
                    <input
                      type="text"
                      value={activeQuery}
                      onChange={(e) => setQuery(activeStep, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && visibleOptions.length === 1) {
                          e.preventDefault();
                          selectOption(activeStep, visibleOptions[0]);
                        } else if (e.key === 'Escape' && activeQuery) {
                          e.stopPropagation();
                          setQuery(activeStep, '');
                        }
                      }}
                      placeholder={SEARCH_PLACEHOLDER[activeStep]}
                      aria-label={SEARCH_PLACEHOLDER[activeStep]}
                      className="glass-input w-full rounded-lg py-2 pl-9 pr-9 text-sm text-[color:var(--text-primary)] placeholder:text-[color:var(--text-muted)] focus:outline-none"
                    />
                    {activeQuery && (
                      <button
                        type="button"
                        onClick={() => setQuery(activeStep, '')}
                        aria-label="Очистить поиск"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-steel-400 transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <span className="hidden shrink-0 font-sans text-[11.5px] tabular-nums text-[color:var(--text-muted)] sm:block">
                    {visibleOptions.length} из {fullOptions.length}
                  </span>
                </div>

                <div className="mt-2.5 max-h-48 overflow-y-auto pr-1">
                  {activeStep === 'engine' ? (
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        aria-pressed={!selectedForStep}
                        onClick={() => selectOption(activeStep, '')}
                        className={pickerChipClass(!selectedForStep)}
                      >
                        {!selectedForStep && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                        <span className="break-words">{allLabel}</span>
                      </button>
                      {visibleOptions.map((option) => {
                        const isSelected = selectedForStep === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => selectOption(activeStep, isSelected ? '' : option)}
                            className={pickerChipClass(isSelected, true)}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                            <span className="min-w-0 break-words">{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        aria-pressed={!selectedForStep}
                        onClick={() => selectOption(activeStep, '')}
                        className={pickerChipClass(!selectedForStep)}
                      >
                        {!selectedForStep && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                        <span className="break-words">{allLabel}</span>
                      </button>
                      {visibleOptions.map((option) => {
                        const isSelected = selectedForStep === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => selectOption(activeStep, isSelected ? '' : option)}
                            className={pickerChipClass(isSelected)}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-amberGold-500" />}
                            <span className="min-w-0 break-words">{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {visibleOptions.length === 0 && (
                    <div className="mt-1.5 flex flex-col items-center gap-2 rounded-lg border border-dashed border-[color:var(--border-color)] px-3 py-4 text-center text-[12.5px] text-[color:var(--text-muted)]">
                      <span>Ничего не найдено по «{activeQuery.trim()}»</span>
                      <button
                        type="button"
                        onClick={() => setQuery(activeStep, '')}
                        className="rounded-md border border-[color:var(--border-color)] bg-[color:var(--bg-card-hover)] px-2.5 py-1 text-xs font-medium text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                      >
                        Сбросить поиск
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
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
