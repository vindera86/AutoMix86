import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  X,
  ChevronRight,
  Wrench,
  CornerDownLeft,
  SearchX,
  ArrowRight,
  ScanLine,
  CornerDownLeft as EnterIcon,
} from 'lucide-react';
import { highlightMatch } from '../utils/highlightMatch';
import { formatCarTitle, getSearchSuggestions, layoutVariant } from '../utils/smartSearch';
import { scrollToSection } from '../utils/scrollToSection';

export default function Hero({
  searchQuery,
  setSearchQuery,
  carsData = [],
  onSelectCar,
  totalCars = 0,
  filteredCount = 0,
  vinInfo = null,
  vinMatches = null,
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [searchQuery]);

  // Подсказки как в поисковике: топ совпадений, опечатки и чужая раскладка.
  const { wordChips, carMatches } = useMemo(() => {
    if (vinMatches) return { wordChips: [], carMatches: vinMatches.slice(0, 8) };
    const raw = searchQuery.trim();
    if (raw.length < 2) return { wordChips: [], carMatches: [] };
    const q = raw.toLowerCase();
    const flipped = layoutVariant(q);

    const chips = new Set();
    const brands = new Set(carsData.map((c) => c.brand).filter(Boolean));
    for (const brand of brands) {
      const low = brand.toLowerCase();
      if (low.includes(q) || (flipped && low.includes(flipped))) chips.add(brand);
      if (chips.size >= 3) break;
    }
    for (const car of carsData) {
      const family = car.family || car.model;
      if (!family) continue;
      const low = family.toLowerCase();
      if (low.includes(q) || (flipped && low.includes(flipped))) {
        chips.add(family);
        if (chips.size >= 4) break;
      }
    }

    return { wordChips: Array.from(chips), carMatches: getSearchSuggestions(carsData, raw, 8) };
  }, [searchQuery, carsData, vinMatches]);

  const rawQuery = searchQuery.trim();
  const hasQuery = rawQuery.length >= 2;
  const showSuggestions = isDropdownOpen && hasQuery;
  const hasSuggestions = wordChips.length > 0 || carMatches.length > 0;

  const closeAndOpenCar = (car) => {
    setIsDropdownOpen(false);
    onSelectCar?.(car);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !(showSuggestions && activeIndex >= 0)) {
      setIsDropdownOpen(false);
      scrollToSection('catalog');
      return;
    }
    if (!showSuggestions || !hasSuggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 < carMatches.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : carMatches.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && carMatches[activeIndex]) {
      e.preventDefault();
      closeAndOpenCar(carMatches[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const focusSearch = () => {
    scrollToSection('hero-search');
    setTimeout(() => document.getElementById('hero-search')?.focus(), 320);
  };

  const brandCount = useMemo(
    () => new Set(carsData.map((c) => c.brand).filter(Boolean)).size,
    [carsData]
  );
  const brandLabel =
    brandCount % 10 === 1 && brandCount % 100 !== 11
      ? 'марка'
      : [2, 3, 4].includes(brandCount % 10) && ![12, 13, 14].includes(brandCount % 100)
        ? 'марки'
        : 'марок';

  const stats = [
    { value: totalCars || '—', label: 'конфигураций' },
    { value: brandCount ? String(brandCount) : '—', label: brandLabel },
    { value: 'VIN', label: 'подбор по номеру' },
    { value: '−40 °C', label: 'климат ХМАО' },
  ];

  return (
    <section id="home" className="relative isolate z-20">
      <div className="hero-stage" aria-hidden="true">
        <img src="assets/hero/car-hero.webp" alt="" decoding="async" fetchpriority="high" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-7 pt-7 sm:px-6 sm:pb-8 sm:pt-10 lg:px-8 lg:pb-12 lg:pt-16">
        <div className="max-w-2xl">
          <span className="eyebrow ui-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-amberGold-500" aria-hidden="true" />
            Каталог запчастей · РФ и ХМАО
          </span>

          <h1
            className="ui-fade-up mt-3 text-[28px] font-black leading-[1.08] tracking-tight text-[color:var(--text-primary)] sm:mt-4 sm:text-4xl lg:text-[52px]"
            style={{ animationDelay: '60ms' }}
          >
            Точность начинается
            <br className="hidden sm:block" /> с <span className="hero-accent">правильного подбора</span>
          </h1>

          <p
            className="ui-fade-up mt-3 max-w-xl text-[13.5px] leading-relaxed text-[color:var(--text-secondary)] sm:mt-4 sm:text-base"
            style={{ animationDelay: '110ms' }}
          >
            Свечи, ремни, ролики, ГРМ, катушки, бронепровода и дворники — отдельно
            и готовыми комплектами. Артикулы и интервалы замены для ХМАО.
          </p>

          <div className="ui-fade-up hero-cta mt-5 sm:mt-7" style={{ animationDelay: '160ms' }}>
            <button type="button" onClick={() => scrollToSection('filters')} className="btn-primary btn-shine">
              <span className="sm:hidden">Подобрать</span>
              <span className="hidden sm:inline">Подобрать по авто</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={focusSearch} className="btn-secondary">
              <ScanLine className="h-4 w-4 text-frost-400" />
              Проверить VIN
            </button>
          </div>

          <dl
            className="ui-fade-up mt-6 grid grid-cols-4 gap-x-3 sm:mt-9 sm:gap-x-6"
            style={{ animationDelay: '220ms' }}
          >
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="font-sans text-base font-bold leading-none text-[color:var(--text-primary)] sm:text-xl">
                  {s.value}
                </dt>
                <dd className="mt-1 text-[11px] leading-tight text-steel-400 sm:mt-1.5 sm:text-[12px]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Поиск */}
        <div
          ref={searchBoxRef}
          className="ui-fade-up relative z-30 mt-6 max-w-3xl sm:mt-9"
          style={{ animationDelay: '260ms' }}
        >
          <div className="glass-panel flex items-center gap-2 rounded-2xl p-2 sm:p-2.5">
            <Search className="ml-2 h-5 w-5 shrink-0 text-amberGold-500" aria-hidden="true" />

            <input
              id="hero-search"
              type="text"
              value={searchQuery}
              onFocus={() => setIsDropdownOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Марка, модель, артикул или VIN"
              aria-label="Поиск по маркам, моделям, двигателям, артикулам и VIN"
              aria-expanded={showSuggestions}
              aria-autocomplete="list"
              role="combobox"
              className="w-full bg-transparent px-1.5 py-2 text-sm text-[color:var(--text-primary)] placeholder:text-[color:var(--text-muted)] focus:outline-none sm:text-base"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsDropdownOpen(false);
                }}
                className="rounded-lg p-2 text-steel-400 transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                title="Очистить"
                aria-label="Очистить поиск"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <div className="hidden shrink-0 items-center pr-2 sm:flex">
              <span className="whitespace-nowrap rounded-lg border border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-2.5 py-1 font-sans text-[12px] font-medium text-steel-300">
                {filteredCount} из {totalCars}
              </span>
            </div>
          </div>

          {showSuggestions && (
            <div className="ui-dropdown absolute inset-x-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
              {hasSuggestions ? (
                <>
                  {wordChips.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 border-b border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-3.5 py-2.5">
                      <span className="mr-1 font-sans text-[12px] text-[color:var(--text-muted)]">Уточнить:</span>
                      {wordChips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            setSearchQuery(chip);
                            setIsDropdownOpen(false);
                          }}
                          className="rounded-lg border border-amberGold-500/35 bg-amberGold-500/12 px-2.5 py-1 text-xs font-semibold text-amberGold-300 transition-colors hover:bg-amberGold-500 hover:text-[#14181d] cursor-pointer"
                        >
                          {highlightMatch(chip, searchQuery)}
                        </button>
                      ))}
                    </div>
                  )}

                  {carMatches.length > 0 && (
                    <ul role="listbox" className="max-h-80 divide-y divide-[color:var(--border-card)] overflow-y-auto">
                      {carMatches.map((car, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <li key={car.id}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => closeAndOpenCar(car)}
                              className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                isActive ? 'bg-[color:var(--bg-card-hover)]' : 'hover:bg-[color:var(--bg-card-hover)]/60'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="mb-0.5 flex items-center gap-2">
                                  <span className="shrink-0 rounded border border-amberGold-500/35 bg-amberGold-500/12 px-1.5 py-0.5 font-sans text-[11px] font-bold uppercase text-amberGold-300">
                                    {highlightMatch(car.brand, searchQuery)}
                                  </span>
                                  <span className="truncate text-xs font-bold text-[color:var(--text-primary)] sm:text-sm">
                                    {highlightMatch(formatCarTitle(car), searchQuery)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 truncate font-sans text-[12px] text-steel-400">
                                  <Wrench className="h-3 w-3 shrink-0 text-amberGold-500" />
                                  <span className="truncate">{highlightMatch(car.engine, searchQuery)}</span>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5 text-[color:var(--text-muted)]">
                                <span className="hidden font-sans text-[12px] sm:inline">{car.years}</span>
                                {isActive ? (
                                  <CornerDownLeft className="h-4 w-4 text-amberGold-500" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="flex items-center justify-between border-t border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-3.5 py-1.5 font-sans text-[12px] text-[color:var(--text-muted)]">
                    <span>Найдено: {filteredCount} из {totalCars}</span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <EnterIcon className="h-3 w-3" /> — открыть · Esc
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-3 px-4 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color:var(--bg-card-hover)] text-steel-300">
                    <SearchX className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[color:var(--text-primary)]">
                      {vinInfo
                        ? vinInfo.brands.length > 0
                          ? `${vinInfo.brands.join(' / ')} распознана, но подходящих карточек нет`
                          : 'VIN не распознан'
                        : `Ничего не найдено по «${rawQuery}»`}
                    </p>
                    <p className="mt-0.5 text-xs text-steel-400">
                      {vinInfo
                        ? 'Проверьте 17 символов VIN и буквы I, O, Q. Для японских авто введите номер кузова, например ACV40-0123456.'
                        : 'Проверьте написание. Поиск понимает опечатки, чужую раскладку и разговорные названия: «буханка», «семёрка», «веста».'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setIsDropdownOpen(false);
                      }}
                      className="mt-2 rounded-lg border border-[color:var(--border-color)] bg-[color:var(--bg-card-hover)] px-2.5 py-1 text-xs font-semibold text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] cursor-pointer"
                    >
                      Очистить поиск
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
