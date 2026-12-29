import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Car,
  CarFront,
  Check,
  Cog,
  Cpu,
  RotateCcw,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { scrollToSection } from '../utils/scrollToSection';

const SEARCH_PLACEHOLDER = {
  brand: 'Найти марку: Toyota, УАЗ',
  family: 'Найти модель: Vesta, Camry',
  engine: 'Найти двигатель: 2ZR, 1.6',
};

const STEP_LABEL = {
  brand: 'Марка',
  family: 'Модель',
  engine: 'Двигатель',
  year: 'Год выпуска',
};

const normalize = (value) => String(value).toLowerCase().replace(/ё/g, 'е').trim();

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

const configWord = (n) => plural(n, 'конфигурация', 'конфигурации', 'конфигураций');

function brandMark(name) {
  const cleaned = String(name || '').replace(/[^A-Za-zА-Яа-яЁё]/g, '');
  return (cleaned[0] || '?').toUpperCase();
}

export default React.memo(function VehiclePicker({
  carsData = [],
  brands = [],
  families = [],
  engines = [],
  selectedBrand,
  setSelectedBrand,
  selectedFamily,
  setSelectedFamily,
  selectedEngine,
  setSelectedEngine,
  selectedYear,
  setSelectedYear,
  filteredCount = 0,
  needsBrand = false,
  brandPickerRequest = 0,
  resetFilters,
}) {
  const [activeStep, setActiveStep] = useState(() => {
    if (selectedEngine || selectedFamily) return 'engine';
    if (selectedBrand) return 'family';
    return 'brand';
  });
  const [queries, setQueries] = useState({ brand: '', family: '', engine: '' });

  // Кнопка «Выбрать марку» из заглушки каталога: переводим подбор на шаг
  // «Марка» и фокусируем поиск по маркам.
  useEffect(() => {
    if (!brandPickerRequest) return undefined;
    setActiveStep('brand');
    setQueries((prev) => ({ ...prev, brand: '' }));
    const raf = requestAnimationFrame(() => {
      document.getElementById('picker-search')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [brandPickerRequest]);

  // Если шаг потерял варианты (марку/модель сбросили чипом), возвращаемся
  // на ближайший доступный шаг.
  useEffect(() => {
    if (brands.length === 0) return; // каталог ещё не загружен
    if (activeStep === 'family' && (!selectedBrand || families.length === 0)) setActiveStep('brand');
    if (activeStep === 'engine' && (!selectedBrand || engines.length === 0)) {
      setActiveStep(selectedBrand && families.length > 0 ? 'family' : 'brand');
    }
  }, [activeStep, selectedBrand, families.length, engines.length, brands.length]);

  const brandCounts = useMemo(() => {
    const map = {};
    for (const car of carsData) {
      if (!car?.brand) continue;
      map[car.brand] = (map[car.brand] || 0) + 1;
    }
    return map;
  }, [carsData]);

  const sortedBrands = useMemo(
    () =>
      [...brands].sort(
        (a, b) =>
          (brandCounts[b] || 0) - (brandCounts[a] || 0) ||
          a.localeCompare(b, 'ru', { sensitivity: 'base' })
      ),
    [brands, brandCounts]
  );

  const sortedFamilies = useMemo(
    () => [...families].sort((a, b) => a.localeCompare(b, 'ru', { sensitivity: 'base' })),
    [families]
  );

  const familyCounts = useMemo(() => {
    const map = {};
    if (!selectedBrand) return map;
    for (const car of carsData) {
      if (car?.brand !== selectedBrand) continue;
      const key = car.family || car.model;
      if (!key) continue;
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [carsData, selectedBrand]);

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
    setQueries((prev) => ({ ...prev, brand: '', family: '', engine: '' }));
    setActiveStep(value ? 'family' : 'brand');
  };

  const selectFamily = (value) => {
    setSelectedFamily(value);
    setSelectedEngine('');
    setQueries((prev) => ({ ...prev, family: '', engine: '' }));
    // Даже «Все модели» — это осознанный выбор: ведём дальше к двигателю.
    setActiveStep('engine');
  };

  const selectEngine = (value) => {
    setSelectedEngine(value);
    setQueries((prev) => ({ ...prev, engine: '' }));
  };

  const handleReset = useCallback(() => {
    resetFilters?.();
    setQueries({ brand: '', family: '', engine: '' });
    setActiveStep('brand');
  }, [resetFilters]);

  const steps = useMemo(
    () => [
      {
        id: 'brand',
        label: 'Марка',
        icon: CarFront,
        value: selectedBrand,
        placeholder: 'Не выбрана',
        disabled: false,
      },
      {
        id: 'family',
        label: 'Модель',
        icon: Cpu,
        value: selectedFamily,
        placeholder: selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели',
        disabled: !selectedBrand || families.length === 0,
      },
      {
        id: 'engine',
        label: 'Двигатель',
        icon: Wrench,
        value: selectedEngine,
        placeholder: 'Все двигатели',
        // Двигатель открывается только после выбора марки — шаги ведут по порядку.
        disabled: !selectedBrand || engines.length === 0,
      },
      {
        id: 'year',
        label: 'Год',
        icon: Calendar,
        value: selectedYear,
        placeholder: 'Любой год',
        disabled: false,
      },
    ],
    [selectedBrand, selectedFamily, selectedEngine, selectedYear, families.length, engines.length]
  );

  const activeStepIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === activeStep)
  );

  const hasSelection = Boolean(selectedBrand || selectedFamily || selectedEngine || selectedYear);

  const activeQuery = activeStep === 'year' ? '' : queries[activeStep] || '';
  const fullOptions =
    activeStep === 'brand'
      ? sortedBrands
      : activeStep === 'family'
        ? sortedFamilies
        : activeStep === 'engine'
          ? engines
          : [];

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

  const onTabKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const dir = event.key === 'ArrowRight' ? 1 : -1;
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

  const selectedForStep =
    activeStep === 'brand'
      ? selectedBrand
      : activeStep === 'family'
        ? selectedFamily
        : activeStep === 'engine'
          ? selectedEngine
          : '';
  const allLabel =
    activeStep === 'family' && selectedBrand
      ? `Все модели ${selectedBrand}`
      : activeStep === 'family'
        ? 'Все модели'
        : 'Все двигатели';
  const allSub =
    activeStep === 'family' && selectedBrand
      ? `${brandCounts[selectedBrand] || 0} ${configWord(brandCounts[selectedBrand] || 0)}`
      : 'Без уточнения';

  const summaryChips = [];
  if (selectedBrand) {
    summaryChips.push({
      key: 'brand',
      label: selectedBrand,
      clear: () => selectBrand(''),
    });
  }
  if (selectedFamily) {
    summaryChips.push({
      key: 'family',
      label: selectedFamily,
      clear: () => selectFamily(''),
    });
  }
  if (selectedEngine) {
    summaryChips.push({
      key: 'engine',
      label: selectedEngine,
      clear: () => selectEngine(''),
    });
  }
  if (selectedYear) {
    summaryChips.push({
      key: 'year',
      label: `${selectedYear} г.`,
      clear: () => setSelectedYear(''),
    });
  }

  const ctaCountText = needsBrand
    ? 'Выберите марку'
    : `Показать ${filteredCount} ${configWord(filteredCount)}`;

  const iconForOption = (stepId) => (stepId === 'brand' ? null : stepId === 'family' ? CarFront : Cog);

  return (
    <section className="picker-deck" aria-labelledby="picker-title">
      <header className="picker-head">
        <div className="picker-head-main">
          <span className="picker-head-icon" aria-hidden="true">
            <Car className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 id="picker-title" className="picker-title">
              Подбор автомобиля
            </h2>
            <p className="picker-subtitle">
              Шаг {activeStepIndex + 1} из {steps.length} · {STEP_LABEL[activeStep]}
            </p>
          </div>
        </div>

        <div className="picker-head-side">
          <span
            className={`picker-status${
              needsBrand || filteredCount === 0 ? ' is-muted' : ' is-found'
            }`}
          >
            <span className="picker-status-dot" aria-hidden="true" />
            {needsBrand
              ? 'Выберите марку'
              : filteredCount === 0
                ? 'Нет совпадений'
                : `${filteredCount} ${configWord(filteredCount)}`}
          </span>
          {hasSelection && (
            <button
              type="button"
              onClick={handleReset}
              className="picker-reset"
              title="Сбросить подбор"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Сбросить</span>
            </button>
          )}
        </div>
      </header>

      <div className="picker-rail" role="tablist" aria-label="Шаги подбора автомобиля">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = activeStep === step.id;
          const isDone = Boolean(step.value) && !isActive;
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
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`picker-step${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}${
                step.value ? ' has-value' : ''
              }`}
            >
              <span className="picker-step-num" aria-hidden="true">
                {isDone ? <Check className="h-3.5 w-3.5" /> : String(index + 1).padStart(2, '0')}
              </span>
              <span className="picker-step-copy">
                <span className="picker-step-label">
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {step.label}
                </span>
                <span className="picker-step-value">{shown}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="picker-panel"
        role="tabpanel"
        aria-labelledby={`picker-tab-${activeStep}`}
        className="picker-panel"
      >
        <div key={activeStep} className="picker-panel-inner">
          {activeStep === 'year' ? (
            <div className="picker-year">
              <div className="picker-year-row">
                <div className="picker-year-field">
                  <Calendar className="picker-year-icon" aria-hidden="true" />
                  <input
                    type="text"
                    inputMode="numeric"
                    id="picker-year-input"
                    value={selectedYear}
                    onChange={(event) => setYear(event.target.value)}
                    placeholder="2010 или 2010-2015"
                    aria-label="Фильтр по году выпуска или диапазону лет"
                    className="picker-year-input"
                  />
                  {selectedYear && (
                    <button
                      type="button"
                      onClick={() => setSelectedYear('')}
                      className="picker-year-clear"
                      aria-label="Сбросить год"
                      title="Сбросить год"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="picker-year-hint">
                  Можно указать год или диапазон. Учитываются все годы выпуска конфигурации.
                </p>
              </div>
              <div className="picker-year-presets">
                {yearPresets.map((preset) => {
                  const isSelected = selectedYear === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedYear(isSelected ? '' : preset.value)}
                      className={`picker-preset${isSelected ? ' is-selected' : ''}`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              <div className="picker-toolbar">
                <div className="picker-search">
                  <Search className="picker-search-icon" aria-hidden="true" />
                  <input
                    id="picker-search"
                    type="text"
                    value={activeQuery}
                    onChange={(event) => setQuery(activeStep, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && visibleOptions.length === 1) {
                        event.preventDefault();
                        selectOption(activeStep, visibleOptions[0]);
                      } else if (event.key === 'Escape' && activeQuery) {
                        event.stopPropagation();
                        setQuery(activeStep, '');
                      }
                    }}
                    placeholder={SEARCH_PLACEHOLDER[activeStep]}
                    aria-label={SEARCH_PLACEHOLDER[activeStep]}
                    className="picker-search-input"
                  />
                  {activeQuery && (
                    <button
                      type="button"
                      onClick={() => setQuery(activeStep, '')}
                      className="picker-search-clear"
                      aria-label="Очистить поиск по вариантам"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <span className="picker-option-count" aria-hidden="true">
                  {visibleOptions.length} из {fullOptions.length}
                </span>
              </div>

              <div
                className={`picker-options${
                  activeStep === 'brand'
                    ? ' picker-options--brands'
                    : activeStep === 'family'
                      ? ' picker-options--families'
                      : ' picker-options--engines'
                }`}
              >
                {!activeQuery && activeStep !== 'brand' && (
                  <button
                    type="button"
                    aria-pressed={!selectedForStep}
                    onClick={() => selectOption(activeStep, '')}
                    className={`picker-tile picker-tile--all${
                      !selectedForStep ? ' is-selected' : ''
                    }`}
                  >
                    <span className="picker-tile-mark" aria-hidden="true">
                      {activeStep === 'family' ? (
                        <CarFront className="h-4 w-4" />
                      ) : (
                        <Cog className="h-4 w-4" />
                      )}
                    </span>
                    <span className="picker-tile-copy">
                      <span className="picker-tile-name">{allLabel}</span>
                      <span className="picker-tile-sub">{allSub}</span>
                    </span>
                    {!selectedForStep && <Check className="picker-tile-check" aria-hidden="true" />}
                  </button>
                )}

                {visibleOptions.map((option) => {
                  const isSelected = selectedForStep === option;
                  const OptionIcon = iconForOption(activeStep);
                  const sub =
                    activeStep === 'brand'
                      ? `${brandCounts[option] || 0} ${configWord(brandCounts[option] || 0)}`
                      : activeStep === 'family'
                        ? `${familyCounts[option] || 0} ${configWord(familyCounts[option] || 0)}`
                        : '';
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectOption(activeStep, isSelected ? '' : option)}
                      title={option}
                      className={`picker-tile picker-tile--${activeStep}${
                        isSelected ? ' is-selected' : ''
                      }`}
                    >
                      {activeStep !== 'engine' && (
                        <span className="picker-tile-mark" aria-hidden="true">
                          {OptionIcon ? (
                            <OptionIcon className="h-4 w-4" />
                          ) : (
                            brandMark(option)
                          )}
                        </span>
                      )}
                      <span className="picker-tile-copy">
                        <span className="picker-tile-name">{option}</span>
                        {sub && <span className="picker-tile-sub">{sub}</span>}
                      </span>
                      {isSelected && <Check className="picker-tile-check" aria-hidden="true" />}
                    </button>
                  );
                })}

                {visibleOptions.length === 0 && (
                  <div className="picker-empty">
                    <span>Ничего не найдено по «{activeQuery.trim()}»</span>
                    <button type="button" onClick={() => setQuery(activeStep, '')}>
                      Сбросить поиск
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <footer className="picker-foot">
        <div className="picker-summary">
          {summaryChips.length > 0 ? (
            <>
              <span className="picker-summary-label">Выбрано:</span>
              {summaryChips.map((chip) => (
                <span key={chip.key} className="picker-chip">
                  <span className="picker-chip-text" title={chip.label}>
                    {chip.label}
                  </span>
                  <button
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Убрать фильтр: ${chip.label}`}
                    className="picker-chip-clear"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </>
          ) : (
            <span className="picker-summary-empty">
              Начните с марки — модель, двигатель и год уточнят выдачу.
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={needsBrand || filteredCount === 0}
          onClick={() => scrollToSection('catalog')}
          className="picker-cta btn-primary btn-shine"
        >
          {ctaCountText}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
});
