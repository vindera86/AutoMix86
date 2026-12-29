import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutGrid,
  Table2,
  Scale,
  Snowflake,
  Menu,
  X,
  Home,
  Car,
  Wrench,
  ScanLine,
  GraduationCap,
  ChevronRight,
} from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import ThemeToggle from './ThemeToggle';
import LiquidTabs from './LiquidTabs';
import { scrollToSection } from '../utils/scrollToSection';

/* Один пункт — одна функция. «Таблица» живёт в переключателе вида,
   «Сравнение» — в кнопке справа, поэтому в меню их нет. */
const NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'catalog', label: 'Каталог', icon: Car },
  { id: 'picker', label: 'Подбор', icon: Wrench },
  { id: 'vin', label: 'VIN', icon: ScanLine },
  { id: 'guide', label: 'Обучение', icon: GraduationCap },
];

const VIEW_ITEMS = [
  { id: 'grid', label: 'Карточки', icon: LayoutGrid, title: 'Вид: карточки' },
  { id: 'table', label: 'Таблица', icon: Table2, title: 'Вид: таблица' },
];

export default React.memo(function Header({
  viewMode,
  setViewMode,
  compareList,
  setIsCompareOpen,
  garageCount = 0,
  setIsGarageOpen,
  onOpenGuide,
  onOpenVin,
  needsBrand = false,
  onOpenBrandPicker,
  theme,
  onToggleTheme,
  winterMode,
  setWinterMode,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [active, setActive] = useState('home');
  // Пока идёт программная прокрутка, скроллспай не перебивает выбранный пункт.
  const scrollLockUntil = useRef(0);

  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (Date.now() < scrollLockUntil.current) return;
        const picker = document.getElementById('filters');
        const catalog = document.getElementById('catalog');
        // «Обучение» — модалка, а не секция страницы, поэтому в scrollspy её нет.
        let current = 'home';
        // Подбор идёт раньше каталога, поэтому проверяем его первым:
        // глубоко в каталоге активным должен оставаться «Каталог».
        if (picker && picker.getBoundingClientRect().top <= 140) current = 'picker';
        if (catalog && catalog.getBoundingClientRect().top <= 160) current = 'catalog';
        setActive(current);
      });
    };
    // Ручная прокрутка сразу снимает блокировку.
    const release = () => {
      scrollLockUntil.current = 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchstart', release, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchstart', release);
    };
  }, []);

  const toggleTheme = () => {
    onToggleTheme?.();
  };

  const goTo = useCallback((id) => {
    scrollLockUntil.current = Date.now() + 1000;
    scrollToSection(id);
  }, []);

  const runAction = useCallback(
    (id, closeMenu = false) => {
      if (closeMenu) setMobileMenuOpen(false);
      setActive(id);
      if (id === 'home') goTo('home');
      else if (id === 'catalog') {
        // Пока марка не выбрана, каталог не смонтирован: ведём к подбору.
        if (needsBrand && onOpenBrandPicker) {
          setActive('picker');
          onOpenBrandPicker();
        } else {
          goTo('catalog');
        }
      } else if (id === 'picker') goTo('filters');
      else if (id === 'vin') {
        scrollLockUntil.current = Date.now() + 1200;
        onOpenVin?.();
      } else if (id === 'guide') onOpenGuide();
    },
    [needsBrand, onOpenBrandPicker, onOpenGuide, onOpenVin, goTo]
  );

  const hasSaved = garageCount > 0 || compareList.length > 0;
  return (
    <>
      <header className="site-header sticky top-0 z-40 w-full border-b border-[color:var(--border-color)]">
        <span className="header-line" aria-hidden="true" />
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 sm:px-6 lg:px-8">
          {/* Знак */}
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
              <span className="hidden items-center gap-1 font-sans text-[11px] uppercase tracking-[0.16em] text-steel-400 sm:flex">
                <Snowflake className="h-3 w-3 text-frost-400" />
                ХМАО · 86
              </span>
            </span>
          </button>

          {/* Меню с жидким стеклом */}
          <nav className="mx-auto hidden xl:block" aria-label="Основная навигация">
            <LiquidTabs items={NAV_ITEMS} value={active} onChange={(id) => runAction(id)} ariaLabel="Разделы сайта" />
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
            <button
              type="button"
              onClick={() => setWinterMode((prev) => !prev)}
              aria-pressed={winterMode}
              className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-sans text-[12px] font-bold tracking-wide transition-colors cursor-pointer sm:flex ${
                winterMode
                  ? 'border-frost-400/50 bg-frost-500/14 text-frost-300 shadow-[0_0_18px_-8px_rgba(89,184,213,0.9)]'
                  : 'border-transparent text-steel-400 hover:bg-[color:var(--bg-card-hover)] hover:text-[color:var(--text-primary)]'
              }`}
              title={
                winterMode
                  ? 'Режим ХМАО (-40 °C): на карточках виден зимний интервал замены'
                  : 'Штатный режим: показаны заводские интервалы замены'
              }
            >
              <Snowflake className={`h-3.5 w-3.5 ${winterMode ? 'animate-pulse' : ''}`} />
              {winterMode ? '−40 °C' : 'Штат'}
            </button>

            <ThemeToggle theme={theme} onToggle={toggleTheme} />

            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
              className="hidden h-9 w-9 place-items-center rounded-xl border border-transparent text-[color:var(--text-secondary)] transition-colors hover:bg-[color:var(--bg-card-hover)] hover:text-[color:var(--text-primary)] lg:grid cursor-pointer"
              title={viewMode === 'grid' ? 'Показать таблицей' : 'Показать карточками'}
              aria-label={viewMode === 'grid' ? 'Показать таблицей' : 'Показать карточками'}
              aria-pressed={viewMode === 'table'}
            >
              {viewMode === 'grid' ? <Table2 className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsGarageOpen(true)}
              className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:flex ${
                garageCount > 0
                  ? 'border-amberGold-500/60 bg-amberGold-500 text-[#14181d]'
                  : 'border-[color:var(--border-color)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]'
              }`}
              title="Мой гараж"
            >
              <Car className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Гараж</span>
              {garageCount > 0 && (
                <span className="rounded-full bg-[#14181d] px-1.5 font-sans text-[11px] font-bold text-amberGold-400">
                  {garageCount}
                </span>
              )}
            </button>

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
                <span className="rounded-full bg-[#14181d] px-1.5 font-sans text-[11px] font-bold text-amberGold-400">
                  {compareList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-[color:var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)] xl:hidden cursor-pointer"
              aria-label={hasSaved ? `Открыть меню (гараж: ${garageCount}, сравнение: ${compareList.length})` : 'Открыть меню'}
            >
              <span className="relative">
                <Menu className="h-4 w-4" />
                {hasSaved && (
                  <span
                    className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-amberGold-500"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="hidden sm:inline">Меню</span>
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div onClick={() => setMobileMenuOpen(false)} className="ui-fade absolute inset-0 bg-black/70" />

          <aside className="ui-drawer absolute inset-y-0 right-0 flex w-[86vw] max-w-sm flex-col border-l border-[color:var(--border-color)] bg-[color:var(--bg-panel)]">
            <div className="flex items-center justify-between border-b border-[color:var(--border-color)] px-4 py-4">
              <div className="flex items-center gap-2.5">
                <img src="assets/logo.svg" alt="" className="h-9 w-9 rounded-[10px] border border-[color:var(--border-color)]" />
                <div>
                  <div className="text-sm font-black tracking-tight text-[color:var(--text-primary)]">
                    NV86 <span className="text-amberGold-500">Auto</span>Mix
                  </div>
                  <div className="flex items-center gap-1 font-sans text-[11px] uppercase tracking-[0.14em] text-steel-400">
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
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                      active === item.id
                        ? 'bg-[color:var(--bg-card-hover)] text-[color:var(--text-primary)]'
                        : 'text-[color:var(--text-secondary)] hover:bg-[color:var(--bg-card-hover)] hover:text-[color:var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-amberGold-500" />
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-[color:var(--text-muted)]" />
                  </button>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-[color:var(--border-color)] p-3">
              <button
                type="button"
                onClick={() => setWinterMode((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left cursor-pointer ${
                  winterMode ? 'border-frost-400/40 bg-frost-500/12' : 'border-[color:var(--border-color)]'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-[color:var(--text-primary)]">
                  <Snowflake className="h-4 w-4 text-frost-400" />
                  Режим ХМАО (−40 °C)
                </span>
                <span className="font-sans text-[11px] font-bold text-steel-400">{winterMode ? 'ВКЛ' : 'ВЫКЛ'}</span>
              </button>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[color:var(--border-color)] px-3 py-2.5">
                <span className="text-xs font-semibold text-[color:var(--text-primary)]">Вид</span>
                <LiquidTabs
                  items={VIEW_ITEMS}
                  value={viewMode}
                  onChange={(id) => {
                    setViewMode(id);
                    setMobileMenuOpen(false);
                  }}
                  ariaLabel="Вид каталога"
                  size="sm"
                  className="liquid--ghost"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[color:var(--border-color)] px-3 py-2.5">
                <span className="text-xs font-semibold text-[color:var(--text-primary)]">Тема</span>
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsGarageOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[color:var(--border-color)] px-3 py-2.5 text-xs font-semibold text-[color:var(--text-primary)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-amberGold-500" />
                  Мой гараж
                </span>
                <span className="font-sans text-[11px] text-steel-400">{garageCount}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsCompareOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[color:var(--border-color)] px-3 py-2.5 text-xs font-semibold text-[color:var(--text-primary)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-amberGold-500" />
                  Сравнение
                </span>
                <span className="font-sans text-[11px] text-steel-400">{compareList.length} / 3</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
});
