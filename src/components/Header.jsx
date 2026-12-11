import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  Table2,
  Scale,
  Snowflake,
  GraduationCap,
  Menu,
  X,
  Home,
  Car,
  Wrench,
  ScanLine,
  ChevronRight,
} from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'catalog', label: 'Каталог автомобилей', icon: Car },
  { id: 'picker', label: 'Подбор запчастей', icon: Wrench },
  { id: 'vin', label: 'VIN-декодер', icon: ScanLine },
  { id: 'table', label: 'Таблица', icon: Table2 },
  { id: 'guide', label: 'Обучение', icon: GraduationCap },
  { id: 'compare', label: 'Сравнение', icon: Scale },
];

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function Header({
  viewMode,
  setViewMode,
  compareList,
  setIsCompareOpen,
  onOpenGuide,
  theme,
  setTheme,
  winterMode,
  setWinterMode,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [active, setActive] = useState('home');

  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  // Light scroll spy: the nav marks the section the reader is in.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const filters = document.getElementById('filters');
        const catalog = document.getElementById('catalog');
        const y = window.scrollY;
        if (y < 260) setActive('home');
        else if (filters && filters.getBoundingClientRect().top < 140) setActive('picker');
        else if (catalog) setActive('catalog');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const runAction = useCallback(
    (id, closeMenu = false) => {
      if (closeMenu) setMobileMenuOpen(false);
      setActive(id);
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (id === 'catalog') {
        scrollToId('catalog');
      } else if (id === 'picker') {
        scrollToId('filters');
      } else if (id === 'vin') {
        scrollToId('hero-search');
        setTimeout(() => document.getElementById('hero-search')?.focus(), 420);
      } else if (id === 'table') {
        setViewMode('table');
        scrollToId('catalog');
      } else if (id === 'guide') {
        onOpenGuide();
      } else if (id === 'compare') {
        setIsCompareOpen(true);
      }
    },
    [onOpenGuide, setIsCompareOpen, setViewMode]
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[color:var(--border-color)] bg-[color:var(--bg-page)]/88 backdrop-blur-xl">
        <span className="header-line" aria-hidden="true" />
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => runAction('home')}
            className="flex min-w-0 shrink-0 items-center gap-2.5 text-left cursor-pointer"
            aria-label="NV86 AutoMix — на главную"
          >
            <img
              src="assets/logo.svg"
              alt=""
              className="h-9 w-9 shrink-0 rounded-[10px] border border-[color:var(--border-color)] object-cover sm:h-10 sm:w-10"
            />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-black leading-tight tracking-tight text-[color:var(--text-primary)] sm:text-lg">
                NV86 <span className="text-amberGold-500">Auto</span>Mix
              </span>
              <span className="hidden items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-steel-400 sm:flex">
                <Snowflake className="h-3 w-3 text-frost-400" />
                ХМАО · 86
              </span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav
            className="mx-auto hidden items-center gap-0.5 xl:flex"
            aria-label="Основная навигация"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => runAction(item.id)}
                className={`nav-link ${active === item.id ? 'is-active' : ''}`}
                aria-current={active === item.id ? 'page' : undefined}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right side controls */}
                      <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
            <button
              type="button"
              onClick={() => setWinterMode((prev) => !prev)}
              className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-wide transition-colors cursor-pointer sm:flex ${
                winterMode
                  ? 'border-frost-400/40 bg-frost-500/12 text-frost-300'
                  : 'border-[color:var(--border-color)] text-steel-400 hover:text-[color:var(--text-primary)]'
              }`}
              title={
                winterMode
                  ? 'Режим ХМАО (-40 °C): показаны зимние интервалы замены'
                  : 'Штатный режим: показаны заводские интервалы замены'
              }
            >
              <Snowflake className="h-3.5 w-3.5" />
              {winterMode ? '-40°C' : 'Штат'}
            </button>

            <ThemeToggle theme={theme} onToggle={toggleTheme} />

            <div className="hidden items-center rounded-xl border border-[color:var(--border-color)] p-0.5 2xl:flex">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1 rounded-[9px] px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[color:var(--bg-card-hover)] text-[color:var(--text-primary)]'
                    : 'text-steel-400 hover:text-[color:var(--text-primary)]'
                }`}
                title="Вид: карточки"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1 rounded-[9px] px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-[color:var(--bg-card-hover)] text-[color:var(--text-primary)]'
                    : 'text-steel-400 hover:text-[color:var(--text-primary)]'
                }`}
                title="Вид: таблица"
              >
                <Table2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:flex ${
                compareList.length > 0
                  ? 'border-amberGold-500/60 bg-amberGold-500 text-[#14181d]'
                  : 'border-[color:var(--border-color)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Сравнение</span>
              {compareList.length > 0 && (
                <span className="rounded-full bg-[#14181d] px-1.5 font-mono text-[10px] font-bold text-amberGold-400">
                  {compareList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] xl:hidden cursor-pointer"
              aria-label="Открыть меню"
            >
              <Menu className="h-4 w-4" />
              <span className="hidden sm:inline">Меню</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="ui-fade absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <aside className="ui-drawer absolute inset-y-0 right-0 flex w-[86vw] max-w-sm flex-col border-l border-[color:var(--border-color)] bg-[color:var(--bg-panel)]">
            <div className="flex items-center justify-between border-b border-[color:var(--border-color)] px-4 py-4">
              <div className="flex items-center gap-2.5">
                <img src="assets/logo.svg" alt="" className="h-9 w-9 rounded-[10px] border border-[color:var(--border-color)]" />
                <div>
                  <div className="text-sm font-black tracking-tight text-[color:var(--text-primary)]">
                    NV86 <span className="text-amberGold-500">Auto</span>Mix
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-steel-400">
                    <Snowflake className="h-3 w-3 text-frost-400" />
                    ХМАО · 86 регион
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Закрыть меню"
                className="rounded-xl border border-[color:var(--border-color)] p-2 text-[color:var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3" aria-label="Мобильная навигация">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runAction(item.id, true)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-[color:var(--text-secondary)] transition-colors hover:bg-[color:var(--bg-card-hover)] hover:text-[color:var(--text-primary)] cursor-pointer"
                  >
                    <Icon className="h-4 w-4 text-amberGold-500" />
                    <span className="flex-1">{item.label}</span>
                    {item.id === 'compare' && compareList.length > 0 && (
                      <span className="rounded-full bg-amberGold-500 px-1.5 font-mono text-[10px] font-bold text-[#14181d]">
                        {compareList.length}
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-steel-500" />
                  </button>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-[color:var(--border-color)] p-3">
              <button
                type="button"
                onClick={() => setWinterMode((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left cursor-pointer ${
                  winterMode
                    ? 'border-frost-400/40 bg-frost-500/12'
                    : 'border-[color:var(--border-color)]'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-[color:var(--text-primary)]">
                  <Snowflake className="h-4 w-4 text-frost-400" />
                  Режим ХМАО (-40 °C)
                </span>
                <span className="font-mono text-[10px] font-bold text-steel-400">
                  {winterMode ? 'ВКЛ' : 'ВЫКЛ'}
                </span>
              </button>

              <div className="flex items-center justify-between rounded-xl border border-[color:var(--border-color)] px-3 py-2.5">
                <span className="text-xs font-semibold text-[color:var(--text-primary)]">
                  Тема
                </span>
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
