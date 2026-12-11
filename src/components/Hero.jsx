import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  X,
  ChevronRight,
  Wrench,
  CornerDownLeft,
  SearchX,
  ArrowRight,
  Flame,
  Settings,
  Snowflake,
} from 'lucide-react';
import { highlightMatch } from '../utils/highlightMatch';
import { scoreCarMatch, formatCarTitle } from '../utils/smartSearch';

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Hero({
  searchQuery,
  setSearchQuery,
  selectedBrand,
  setSelectedBrand,
  brands = [],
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
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [searchQuery]);

  // Fast word & model suggestions when user types >= 2 chars
  const { wordChips, carMatches } = useMemo(() => {
    // A decoded VIN (or frame number) has no text match to score: show the
    // cards that the decoder selected instead of "ничего не найдено".
    if (vinMatches) {
      return { wordChips: [], carMatches: vinMatches.slice(0, 7) };
    }
    const raw = searchQuery.trim();
    if (raw.length < 2) return { wordChips: [], carMatches: [] };
    const q = raw.toLowerCase();

    // 1) Matching brand / family keywords
    const wordSet = new Set();
    for (const b of brands) {
      if (b.toLowerCase().includes(q)) wordSet.add(b);
      if (wordSet.size >= 4) break;
    }
    if (wordSet.size < 5) {
      for (const car of carsData) {
        if (car.family && car.family.toLowerCase().includes(q)) {
          wordSet.add(car.family);
          if (wordSet.size >= 5) break;
        }
      }
    }

    // 2) Scored matching car entries (top 7) using smart colloquial + year search
    const scored = [];
    for (const car of carsData) {
      const score = scoreCarMatch(car, q);
      if (score > 0) {
        scored.push({ car, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return {
      wordChips: Array.from(wordSet),
      carMatches: scored.slice(0, 7).map((item) => item.car),
    };
  }, [searchQuery, brands, carsData, vinMatches]);

  const rawQuery = searchQuery.trim();
  const hasQuery = rawQuery.length >= 2;
  const showSuggestions = isDropdownOpen && hasQuery;
  const hasSuggestions = wordChips.length > 0 || carMatches.length > 0;

  const handleKeyDown = (e) => {
    if (!showSuggestions || !hasSuggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 < carMatches.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : carMatches.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && carMatches[activeIndex]) {
      e.preventDefault();
      setIsDropdownOpen(false);
      onSelectCar?.(carMatches[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const popularBrands = [
    'Все марки',
    'LADA',
    'Haval',
    'Belgee / Geely',
    'Chery / Tenet',
    'Hyundai',
    'KIA',
    'Toyota',
    'Renault',
    'Volkswagen',
    'УАЗ',
  ];

  const stats = [
    { value: totalCars || '—', label: 'конфигураций' },
    { value: brands.length || '—', label: 'марок' },
    { value: '3', label: 'категории запчастей' },
    { value: '−40 °C', label: 'климат ХМАО' },
  ];

  return (
    <section id="home" className="relative isolate overflow-hidden">
      {/* Cinematic stage */}
      <div className="hero-stage" aria-hidden="true">
        <img
          src="assets/hero/car-hero.webp"
          alt=""
          decoding="async"
          fetchpriority="high"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pb-12 lg:pt-16">
        <div className="max-w-2xl">
          <span className="eyebrow ui-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-amberGold-500" aria-hidden="true" />
            Каталог запчастей · РФ и ХМАО
          </span>

          <h1
            className="ui-fade-up mt-4 text-[30px] font-black leading-[1.06] tracking-tight text-[color:var(--text-primary)] sm:text-4xl lg:text-[52px]"
            style={{ animationDelay: '60ms' }}
          >
            Точность начинается
            <br className="hidden sm:block" /> с <span className="hero-accent">правильного подбора</span>
          </h1>

          <p
            className="ui-fade-up mt-4 max-w-xl text-sm leading-relaxed text-[color:var(--text-secondary)] sm:text-base"
            style={{ animationDelay: '110ms' }}
          >
            Автомобильные запчасти, технические характеристики и проверенные аналоги
            в одной системе.
          </p>

          <div
            className="ui-fade-up mt-7 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '160ms' }}
          >
            <button
              type="button"
              onClick={() => scrollToId('filters')}
              className="btn-primary btn-shine"
            >
              Подобрать запчасти
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToId('catalog')}
              className="btn-secondary"
            >
              Открыть каталог
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <dl
            className="ui-fade-up mt-9 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4"
            style={{ animationDelay: '220ms' }}
          >
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="font-mono text-lg font-bold leading-none text-[color:var(--text-primary)] sm:text-xl">
                  {s.value}
                </dt>
                <dd className="mt-1.5 text-[11px] leading-tight text-steel-400">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Search */}
        <div
          ref={searchBoxRef}
          className="ui-fade-up relative z-30 mt-9 max-w-3xl"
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
              className="w-full bg-transparent px-1.5 py-2 text-sm text-[color:var(--text-primary)] placeholder:text-steel-500 focus:outline-none sm:text-base"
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
              <span className="whitespace-nowrap rounded-lg border border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-2.5 py-1 font-mono text-[11px] font-medium text-steel-300">
                {filteredCount} из {totalCars}
              </span>
            </div>
          </div>

          {/* Suggestions */}
          {showSuggestions && (
            <div className="ui-dropdown absolute inset-x-0 mt-2 z-50 overflow-hidden rounded-2xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
              {hasSuggestions ? (
                <>
                  {wordChips.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 border-b border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-3.5 py-2.5">
                      <span className="mr-1 font-mono text-[11px] text-steel-500">
                        Совпадения:
                      </span>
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
                    <ul
                      role="listbox"
                      className="max-h-80 divide-y divide-[color:var(--border-card)] overflow-y-auto"
                    >
                      {carMatches.map((car, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <li key={car.id}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => {
                                setIsDropdownOpen(false);
                                onSelectCar?.(car);
                              }}
                              className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                isActive ? 'bg-[color:var(--bg-card-hover)]' : 'hover:bg-[color:var(--bg-card-hover)]/60'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="mb-0.5 flex items-center gap-2">
                                  <span className="shrink-0 rounded border border-amberGold-500/35 bg-amberGold-500/12 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amberGold-300">
                                    {highlightMatch(car.brand, searchQuery)}
                                  </span>
                                  <span className="truncate text-xs font-bold text-[color:var(--text-primary)] sm:text-sm">
                                    {highlightMatch(formatCarTitle(car), searchQuery)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 truncate font-mono text-[11px] text-steel-400">
                                  <Wrench className="h-3 w-3 shrink-0 text-amberGold-500" />
                                  <span className="truncate">
                                    {highlightMatch(car.engine, searchQuery)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5 text-steel-500">
                                <span className="hidden font-mono text-[11px] sm:inline">
                                  {car.years}
                                </span>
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

                  <div className="flex items-center justify-between border-t border-[color:var(--border-color)] bg-[color:var(--bg-input)] px-3.5 py-1.5 font-mono text-[11px] text-steel-500">
                    <span>
                      Найдено: {filteredCount} из {totalCars}
                    </span>
                    <span className="hidden sm:inline">↑↓ выбор · Enter — техкарта · Esc</span>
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
                        ? 'Проверьте, что в VIN 17 символов и нет букв I, O, Q. Для японских авто можно ввести номер кузова, например ACV40-0123456.'
                        : 'Проверьте написание марки или артикула. Работают разговорные названия: «буханка», «семёрка», «веста».'}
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

        {/* Popular brands */}
        <div
          className="chip-rail ui-fade-up no-scrollbar mt-5 flex max-w-3xl flex-nowrap items-center gap-1.5 overflow-x-auto rounded-2xl border border-[color:var(--border-color)] bg-[color:var(--bg-panel)] p-1.5 backdrop-blur-md sm:flex-wrap sm:overflow-visible"
          style={{ animationDelay: '320ms' }}
        >
          {popularBrands.map((b) => {
            const isActive = selectedBrand === b || (b === 'Все марки' && !selectedBrand);
            return (
              <button
                key={b}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedBrand(b === 'Все марки' ? '' : b)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amberGold-500 text-[#14181d]'
                    : 'text-steel-300 hover:bg-[color:var(--bg-card-hover)] hover:text-[color:var(--text-primary)]'
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>

        {/* Category hint */}
        <div className="mt-5 hidden items-center gap-6 text-[11px] text-steel-500 sm:flex">
          <span className="flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amberGold-600" /> Свечи зажигания
          </span>
          <span className="flex items-center gap-1.5">
            <Settings className="h-3.5 w-3.5 text-amberGold-600" /> Ремни ГРМ и навесные
          </span>
          <span className="flex items-center gap-1.5">
            <Snowflake className="h-3.5 w-3.5 text-frost-400" /> Дворники и зимние интервалы
          </span>
        </div>
      </div>
    </section>
  );
}
