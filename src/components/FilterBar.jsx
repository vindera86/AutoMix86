import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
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
  X
} from 'lucide-react';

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
  hasActiveFilters
}) {
  const [openDropdown, setOpenDropdown] = useState(null); // 'brand' | 'family' | 'engine' | null
  const brandDropdownRef = useRef(null);
  const familyDropdownRef = useRef(null);
  const engineDropdownRef = useRef(null);

  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (e) => {
      const refs = [brandDropdownRef, familyDropdownRef, engineDropdownRef];
      const insideAny = refs.some((r) => r.current && r.current.contains(e.target));
      if (!insideAny) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [openDropdown]);

  const groupedBrands = useMemo(() => {
    const sorted = [...brands].sort((a, b) => a.localeCompare(b, 'ru', { sensitivity: 'base' }));
    const groups = [];
    let currentLetter = '';
    for (const brand of sorted) {
      const letter = brand.charAt(0).toUpperCase();
      if (letter !== currentLetter) {
        currentLetter = letter;
        groups.push({ letter, items: [brand] });
      } else {
        groups[groups.length - 1].items.push(brand);
      }
    }
    return groups;
  }, [brands]);

  const quickFilters = [
    { id: 'all', label: 'Все', icon: Car },
    { id: 'chain', label: 'Цепь ГРМ', icon: Link2 },
    { id: 'iridium', label: 'Иридий / Платина', icon: Sparkles },
    { id: 'vin', label: 'По VIN', icon: FileSearch },
  ];

  return (
    <div className="w-full glass-panel rounded-2xl p-3.5 sm:p-4 mb-5 border border-white/10 shadow-xl">
      <div className="flex flex-col gap-3">
        
        {/* Filter Title & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amberGold-500/20 text-amberGold-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-wide">
              Подбор по авто
            </h2>
            <span className="whitespace-nowrap text-xs font-mono text-slate-700 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 px-2 py-0.5 rounded-md border border-slate-300 dark:border-white/5">
              Найдено: <strong className="text-amberGold-700 dark:text-amberGold-400 font-semibold">{filteredCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить всё</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Step Selectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          
          {/* Step 1: Brand (Alphabetical with letter headers & dividers) */}
          <div className="flex flex-col gap-1.5" ref={brandDropdownRef}>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-amberGold-400" />
              <span>1. Марка автомобиля</span>
            </label>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={openDropdown === 'brand'}
                onClick={() => setOpenDropdown((prev) => (prev === 'brand' ? null : 'brand'))}
                className="w-full glass-input text-slate-200 text-sm rounded-xl px-3.5 py-2.5 pr-9 text-left flex items-center justify-between focus:outline-none transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {selectedBrand || `Все марки (${brands.length})`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
                    openDropdown === 'brand' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'brand' && (
                <div
                  role="listbox"
                  aria-label="Выбор марки автомобиля"
                  className="absolute left-0 right-0 mt-1.5 z-50 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-carbon-900 border border-slate-300 dark:border-white/15 shadow-2xl py-1.5"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={!selectedBrand}
                    onClick={() => {
                      setSelectedBrand('');
                      setSelectedFamily('');
                      setSelectedEngine('');
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                      !selectedBrand
                        ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400 font-semibold'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <span>Все марки ({brands.length})</span>
                    {!selectedBrand && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0" />}
                  </button>

                  {groupedBrands.map((group) => (
                    <div key={group.letter} className="mt-1">
                      <div className="flex items-center gap-2 px-3 pt-2 pb-1">
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-md text-[11px] font-bold font-mono bg-amberGold-500/15 text-amberGold-700 dark:text-amberGold-400 border border-amberGold-500/30 shrink-0">
                          {group.letter}
                        </span>
                        <div className="h-px flex-1 border-t border-slate-200 dark:border-white/10" />
                      </div>
                      {group.items.map((b) => {
                        const isSelected = selectedBrand === b;
                        return (
                          <button
                            key={b}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedBrand(b);
                              setSelectedFamily('');
                              setSelectedEngine('');
                              setOpenDropdown(null);
                            }}
                            className={`w-full px-3.5 py-1.5 pl-6 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400 font-semibold'
                                : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                            }`}
                          >
                            <span className="truncate">{b}</span>
                            {isSelected && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Family / Model (Custom wrapped dropdown) */}
          <div className="flex flex-col gap-1.5" ref={familyDropdownRef}>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amberGold-400" />
              <span>2. Семейство / Модель</span>
            </label>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={openDropdown === 'family'}
                disabled={families.length === 0}
                onClick={() => setOpenDropdown((prev) => (prev === 'family' ? null : 'family'))}
                className="w-full glass-input text-slate-200 text-sm rounded-xl px-3.5 py-2.5 pr-9 text-left flex items-center justify-between focus:outline-none transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="truncate">
                  {selectedFamily || (selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели')}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
                    openDropdown === 'family' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'family' && families.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Выбор семейства или модели"
                  className="absolute left-0 right-0 mt-1.5 z-50 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-carbon-900 border border-slate-300 dark:border-white/15 shadow-2xl py-1.5"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={!selectedFamily}
                    onClick={() => {
                      setSelectedFamily('');
                      setSelectedEngine('');
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      !selectedFamily
                        ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400 font-semibold'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <span>{selectedBrand ? `Все модели ${selectedBrand}` : 'Все модели'}</span>
                    {!selectedFamily && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0" />}
                  </button>

                  {families.map((f) => {
                    const isSelected = selectedFamily === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedFamily(f);
                          setSelectedEngine('');
                          setOpenDropdown(null);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-sm flex items-start justify-between gap-2 transition-colors cursor-pointer border-t border-slate-100 dark:border-white/5 ${
                          isSelected
                            ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400 font-semibold'
                            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="whitespace-normal leading-snug">{f}</span>
                        {isSelected && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Engine (Custom wrapped dropdown with clean code + details formatting) */}
          <div className="flex flex-col gap-1.5" ref={engineDropdownRef}>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amberGold-400" />
              <span>3. Двигатель / Модификация</span>
            </label>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={openDropdown === 'engine'}
                disabled={engines.length === 0}
                onClick={() => setOpenDropdown((prev) => (prev === 'engine' ? null : 'engine'))}
                className="w-full glass-input text-slate-200 text-sm rounded-xl px-3.5 py-2.5 pr-9 text-left flex items-center justify-between focus:outline-none transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="truncate">
                  {selectedEngine || 'Все двигатели'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
                    openDropdown === 'engine' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'engine' && engines.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Выбор двигателя или модификации"
                  className="absolute left-0 right-0 md:min-w-[340px] mt-1.5 z-50 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-carbon-900 border border-slate-300 dark:border-white/15 shadow-2xl py-1.5"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={!selectedEngine}
                    onClick={() => {
                      setSelectedEngine('');
                      setOpenDropdown(null);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      !selectedEngine
                        ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400 font-semibold'
                        : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <span>Все двигатели ({engines.length})</span>
                    {!selectedEngine && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0" />}
                  </button>

                  {engines.map((e) => {
                    const isSelected = selectedEngine === e;
                    const parenIdx = e.indexOf('(');
                    const mainName = parenIdx > 0 ? e.slice(0, parenIdx).trim() : e;
                    const subDetails = parenIdx > 0 ? e.slice(parenIdx).trim() : '';
                    return (
                      <button
                        key={e}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedEngine(e);
                          setOpenDropdown(null);
                        }}
                        className={`w-full px-3.5 py-2 text-left flex items-start justify-between gap-2 transition-colors cursor-pointer border-t border-slate-100 dark:border-white/5 ${
                          isSelected
                            ? 'bg-amberGold-500/20 text-amberGold-700 dark:text-amberGold-400'
                            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold whitespace-normal leading-snug">
                            {mainName}
                          </div>
                          {subDetails && (
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-normal leading-snug mt-0.5">
                              {subDetails}
                            </div>
                          )}
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-amberGold-600 dark:text-amberGold-400 shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Step 4: Approximate Year */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amberGold-400" />
              <span>4. Год выпуска</span>
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={selectedYear}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setSelectedYear(digits);
                }}
                placeholder="Например: 2010"
                aria-label="Фильтр по году выпуска"
                className="w-full glass-input text-slate-200 placeholder-slate-400 text-sm rounded-xl px-3.5 py-2.5 pr-9 focus:outline-none transition-colors font-mono"
              />
              {selectedYear ? (
                <button
                  type="button"
                  onClick={() => setSelectedYear('')}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 absolute right-2 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                  title="Сбросить год"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Calendar className="w-4 h-4 text-slate-400/60 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
            </div>
          </div>

        </div>

        {/* Practical Quick Technical Filters */}
        <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          
          <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 sm:gap-1.5 w-full sm:w-auto p-1 rounded-2xl bg-slate-200/65 dark:bg-[#0b162a]/70 backdrop-blur-md border border-slate-300/80 dark:border-[#60a5fa]/20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.45)] dark:shadow-[inset_0_1px_2px_rgba(147,197,253,0.12)]">
            <span className="hidden md:inline text-xs font-mono text-slate-600 dark:text-slate-400 font-semibold px-2">
              Фильтр:
            </span>

            {quickFilters.map((qf) => {
              const Icon = qf.icon;
              const isActive = activeQuickFilter === qf.id;
              return (
                <button
                  key={qf.id}
                  type="button"
                  onClick={() => setActiveQuickFilter(isActive && qf.id !== 'all' ? 'all' : qf.id)}
                  className={`relative z-10 flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    isActive 
                      ? 'text-slate-900 dark:text-[#e0f2fe]' 
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="filter-quick-pill"
                      transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.85 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-b from-white/95 to-[#dbeafe]/85 dark:from-[#1e3a6d]/90 dark:to-[#122647]/95 backdrop-blur-md border border-white dark:border-[#93c5fd]/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_-2px_rgba(14,165,233,0.28)] dark:shadow-[inset_0_1px_1px_rgba(186,230,253,0.35),0_4px_12px_-2px_rgba(2,6,23,0.55)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{qf.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex text-xs text-slate-400 font-mono items-center gap-2 shrink-0">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Онлайн-подбор без задержек</span>
          </div>

        </div>

      </div>
    </div>
  );
}
