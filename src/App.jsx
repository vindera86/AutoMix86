import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useDeferredValue,
  useRef,
  lazy,
  Suspense,
} from 'react';
import carsUrl from './data/cars.json?url';

import Header from './components/Header';
import AmbientSky from './components/AmbientSky';
import Hero from './components/Hero';
import FilterBar from './components/FilterBar';
import VehiclePicker from './components/VehiclePicker';
import PickerHint from './components/PickerHint';
import CarCard from './components/CarCard';
import CompareDrawer from './components/CompareDrawer';
import GarageDrawer from './components/GarageDrawer';
import TableView from './components/TableView';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ScrollToTop from './components/ScrollToTop';
import QuickResultBanner from './components/QuickResultBanner';
import VinDecodeBanner from './components/VinDecodeBanner';
import Reveal from './components/Reveal';
import CardReveal from './components/CardReveal';
import {
  isValidVinFormat,
  isVinOrFrameFormat,
  decodeVinLocal,
  decodeFrameNumber,
  decodeFrameOnline,
  isFrameLike,
  decodeVinWithNhtsa,
  parseYearRange,
} from './utils/vinDecoder';
import { matchVinCars } from './utils/vinMatch';
import { scoreCarMatch } from './utils/smartSearch';
import { scrollToSection } from './utils/scrollToSection';
import useGarage from './hooks/useGarage';

// The detail modal + blueprint diagrams are by far the heaviest part of the app
// and are only needed once a card is opened, so they load in their own chunk.
// memo keeps the lazy modal idle while closed even when App state changes.
const CarDetailModal = React.memo(lazy(() => import('./components/CarDetailModal')));
const SparkPlugGuideModal = React.memo(lazy(() => import('./components/SparkPlugGuideModal')));

const CARS_PER_PAGE = 24;

export default function App() {
  // The catalogue (~760 kB, ~99 kB gzipped) is served as a static JSON asset
  // instead of being bundled into JS: it no longer bloats the main chunk and the
  // browser caches + parses it as data, not as script.
  const [carsData, setCarsData] = useState([]);
  const [dataState, setDataState] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    let cancelled = false;
    fetch(carsUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setCarsData(Array.isArray(data) ? data : []);
        setDataState('ready');
      })
      .catch(() => {
        if (!cancelled) setDataState('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Перелив темы: световая волна проходит по странице в момент смены.
  const [themeSweep, setThemeSweep] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('nv86-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {
      /* localStorage unavailable */
    }
    return 'dark';
  });
  const initialParams = useMemo(() => new URLSearchParams(window.location.search), []);

  const [winterMode, setWinterMode] = useState(() => {
    try {
      const saved = localStorage.getItem('nv86-winter');
      if (saved === 'false') return false;
      if (saved === 'true') return true;
    } catch (e) {
      /* localStorage unavailable */
    }
    return true;
  });

  const [selectedBrand, setSelectedBrand] = useState(() => initialParams.get('brand') || '');
  const [selectedFamily, setSelectedFamily] = useState(() => initialParams.get('family') || '');
  const [selectedEngine, setSelectedEngine] = useState(() => initialParams.get('engine') || '');
  const [selectedYear, setSelectedYear] = useState(() => initialParams.get('year') || '');
  const [searchQuery, setSearchQuery] = useState(() => initialParams.get('q') || '');
  const deferredQuery = useDeferredValue(searchQuery);
  const [activeQuickFilter, setActiveQuickFilter] = useState(() => {
    const f = initialParams.get('filter');
    return f === 'chain' || f === 'iridium' || f === 'vin' ? f : 'all';
  }); // 'all' | 'chain' | 'iridium' | 'vin'
  const [viewMode, setViewMode] = useState(() => (initialParams.get('view') === 'table' ? 'table' : 'grid')); // 'grid' | 'table'

  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedCarTab, setSelectedCarTab] = useState('plugs');

  // Deep link: ?car=<id> opens that car's tech card as soon as the catalogue
  // is parsed. The id is consumed once so closing the modal stays closed.
  const pendingCarId = useRef(initialParams.get('car'));
  useEffect(() => {
    if (dataState !== 'ready' || !pendingCarId.current) return;
    const match = carsData.find((c) => String(c.id) === pendingCarId.current);
    pendingCarId.current = null;
    if (match) setSelectedCar(match);
  }, [dataState, carsData]);
  const handleSelectCar = useCallback((car, tab = 'plugs') => {
    setSelectedCarTab(tab);
    setSelectedCar(car);
  }, []);
  const handleCloseCar = useCallback(() => setSelectedCar(null), []);
  const openGuide = useCallback(() => setIsGuideOpen(true), []);
  const closeGuide = useCallback(() => setIsGuideOpen(false), []);
  const [compareList, setCompareList] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isGarageOpen, setIsGarageOpen] = useState(false);
  const [brandPickerRequest, setBrandPickerRequest] = useState(0);
  const [vinPanelRequest, setVinPanelRequest] = useState(0);
  const { garageIds, isInGarage, toggleGarage, removeFromGarage, clearGarage } = useGarage();
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'asc' });
  const [vinInfo, setVinInfo] = useState(null);
  const [vinLoading, setVinLoading] = useState(false);

  const isVinSearch = useMemo(() => isVinOrFrameFormat(deferredQuery), [deferredQuery]);

  // Decode VIN or Japanese Frame number locally + enrich global VINs via NHTSA vPIC API
  useEffect(() => {
    const frame = decodeFrameNumber(deferredQuery);
    if (frame) {
      setVinInfo(frame);
      setVinLoading(false);
      return;
    }

    if (!isValidVinFormat(deferredQuery)) {
      if (!isFrameLike(deferredQuery)) {
        setVinInfo(null);
        setVinLoading(false);
        return;
      }

      // Неизвестный локальному справочнику кузовной номер (например, ZRE172):
      // пробуем бесплатный онлайн-справочник кузовов, пока показываем заглушку.
      const raw = deferredQuery.trim().toUpperCase();
      const pending = {
        vin: raw,
        isFrame: true,
        wmi: raw.split('-')[0],
        brands: [],
        plant: '',
        year: null,
        yearAlt: null,
        yearCandidates: [],
        yearNote: '',
        modelHint: '',
        modelHints: [],
        genTokens: [],
        excludeHint: '',
        displacement: '',
        source: 'Онлайн-справочник кузовов',
        online: false,
      };
      setVinInfo(pending);
      setVinLoading(true);

      const controller = new AbortController();
      decodeFrameOnline(deferredQuery, controller.signal)
        .then((online) => {
          if (!controller.signal.aborted) setVinInfo(online || pending);
        })
        .finally(() => {
          if (!controller.signal.aborted) setVinLoading(false);
        });

      return () => controller.abort();
    }

    const local = decodeVinLocal(deferredQuery);
    setVinInfo(local);
    setVinLoading(true);

    const controller = new AbortController();
    decodeVinWithNhtsa(deferredQuery, controller.signal)
      .then((enriched) => {
        if (!controller.signal.aborted && enriched) {
          setVinInfo(enriched);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setVinLoading(false);
        }
      });

    return () => controller.abort();
  }, [deferredQuery]);

  // Progressive loading limit for buttery smooth 60fps scrolling
  const [visibleCount, setVisibleCount] = useState(CARS_PER_PAGE);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!reduce) {
      setThemeSweep(true);
      window.setTimeout(() => setThemeSweep(false), 760);
    }
    setTheme(next);
  }, [theme]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    // Suppress transitions for the swap itself: animating colour across the
    // whole document was the main cost of the light/dark toggle.
    root.classList.add('theme-switching');
    root.style.colorScheme = theme;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    const release = () => {
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    };
    release();
    try {
      localStorage.setItem('nv86-theme', theme);
    } catch (e) {
      /* localStorage unavailable */
    }
  }, [theme]);

  // Warm the modal chunk while the browser is idle so the first open is instant
  useEffect(() => {
    const idle =
      window.requestIdleCallback ||
      ((cb) => setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 0 }), 1200));
    const id = idle(() => {
      import('./components/CarDetailModal').catch(() => {});
      import('./components/SparkPlugGuideModal').catch(() => {});
    });
    return () => {
      if (window.cancelIdleCallback && typeof id === 'number') window.cancelIdleCallback(id);
    };
  }, []);

  // Pause the decorative loops while the tab is in the background.
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => root.classList.toggle('is-hidden', document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  // Persist winterMode
  useEffect(() => {
    try {
      localStorage.setItem('nv86-winter', String(winterMode));
    } catch (e) {
      /* localStorage unavailable */
    }
  }, [winterMode]);

  // Sync filters and view mode with URL query parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedBrand) params.set('brand', selectedBrand);
    if (selectedFamily) params.set('family', selectedFamily);
    if (selectedEngine) params.set('engine', selectedEngine);
    if (selectedYear) params.set('year', selectedYear);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (activeQuickFilter !== 'all') params.set('filter', activeQuickFilter);
    if (viewMode !== 'grid') params.set('view', viewMode);
    if (selectedCar) params.set('car', String(selectedCar.id));
    else if (pendingCarId.current) params.set('car', pendingCarId.current);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [selectedBrand, selectedFamily, selectedEngine, selectedYear, searchQuery, activeQuickFilter, viewMode, selectedCar]);

  // Reset pagination when search or filters change
  useEffect(() => {
    setVisibleCount(CARS_PER_PAGE);
  }, [selectedBrand, selectedFamily, selectedEngine, selectedYear, searchQuery, activeQuickFilter]);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    setIsToastVisible(true);
    setTimeout(() => {
      setIsToastVisible(false);
    }, 2200);
  }, []);

  const copyToClipboard = useCallback((text, successMsg = 'Скопировано в буфер!') => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg);
    }).catch(() => {
      showToast('Скопировано');
    });
  }, [showToast]);

  // Unique Brands
  const brands = useMemo(() => {
    const set = new Set(carsData.map((c) => c.brand).filter(Boolean));
    return Array.from(set).sort();
  }, [carsData]);

  // Unique Families for selected Brand
  const families = useMemo(() => {
    if (!selectedBrand) return [];
    const list = carsData
      .filter((c) => c.brand === selectedBrand)
      .map((c) => c.family || c.model)
      .filter(Boolean);
    return Array.from(new Set(list)).sort();
  }, [carsData, selectedBrand]);

  // Год: «2010» или диапазон «2010-2015»
  const yearRange = useMemo(() => {
    const m = String(selectedYear || '').match(/^(\d{4})(?:-(\d{4}))?$/);
    if (!m) return null;
    const a = Number(m[1]);
    const b = Number(m[2] || m[1]);
    return { from: Math.min(a, b), to: Math.max(a, b) };
  }, [selectedYear]);

  const matchesYearRange = useCallback((years) => {
    if (!yearRange) return true;
    const r = parseYearRange(years);
    if (!r) return true;
    return r.end >= yearRange.from && r.start <= yearRange.to;
  }, [yearRange]);

  // Unique Engines for selected Brand, Family & optional Year
  const engines = useMemo(() => {
    let list = carsData;
    if (selectedBrand) {
      list = list.filter((c) => c.brand === selectedBrand);
    }
    if (selectedFamily) {
      list = list.filter((c) => (c.family || c.model) === selectedFamily);
    }
    if (yearRange) {
      list = list.filter((c) => matchesYearRange(c.years));
    }
    const engSet = new Set(list.map((c) => c.engine).filter(Boolean));
    return Array.from(engSet).sort();
  }, [carsData, selectedBrand, selectedFamily, yearRange, matchesYearRange]);

  // Строгое сопоставление VIN с карточками (общий результат для сетки и баннера).
  const vinMatch = useMemo(
    () => (isVinSearch && vinInfo ? matchVinCars(carsData, vinInfo) : null),
    [isVinSearch, vinInfo, carsData]
  );

  // Каталог показывает карточки только после выбора марки (или при активном
  // поиске/VIN). Пока стоит «Все марки», тяжёлая сетка не монтируется вовсе.
  const queryActive = deferredQuery.trim().length > 0;
  const catalogLocked = !selectedBrand && !queryActive;

  // Filtered cars logic.
  // The query is deferred: the input stays instant while the grid
  // re-renders at a lower priority, so typing never drops frames.
  const filteredCars = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    if (!selectedBrand && !q) return [];

    let list = carsData.filter((car) => {
      if (selectedBrand && car.brand !== selectedBrand) return false;
      if (selectedFamily && (car.family || car.model) !== selectedFamily) return false;
      if (selectedEngine && car.engine !== selectedEngine) return false;
      if (!matchesYearRange(car.years)) return false;

      // Smart technical filters
      if (activeQuickFilter === 'chain') {
        if (!car.timing.toLowerCase().includes('цепь')) return false;
      } else if (activeQuickFilter === 'iridium') {
        const fullPlugs = (car.ngk + car.denso + car.bosch + car.oem).toLowerCase();
        if (!fullPlugs.includes('иридий') && !fullPlugs.includes('платина') && !fullPlugs.includes('iridium')) {
          return false;
        }
      } else if (activeQuickFilter === 'vin') {
        if (!car.oem.includes('VIN')) return false;
      }

      // VIN-based filtering when 17-char VIN is entered.
      // An unrecognised VIN must not dump the whole catalogue: show nothing
      // and let the banner explain why.
      if (isVinSearch && vinInfo) {
        if (vinInfo.brands.length === 0) return false;
        if (!vinInfo.brands.includes(car.brand)) return false;
        return true;
      }

      // Smart multi-token & colloquial + year text search
      if (q && scoreCarMatch(car, q) === 0) {
        return false;
      }

      return true;
    });

    // Строгое сопоставление VIN: в выдаче только лучшие совпадения по
    // поколению, модели, году и объёму двигателя — без «чужих» карточек.
    if (isVinSearch && vinMatch) {
      const allowed = new Set(vinMatch.list.map((c) => c.id));
      list = list.filter((c) => allowed.has(c.id));
    }

    return list;
  }, [carsData, selectedBrand, selectedFamily, selectedEngine, matchesYearRange, deferredQuery, activeQuickFilter, isVinSearch, vinInfo, vinMatch]);

  // Explain a poor VIN result instead of leaving an unexplained empty grid:
  // the brand may be absent from the catalogue, or the decoded model may not
  // match any card, in which case the whole brand is shown.
  const vinDecodeHints = useMemo(() => {
    if (!isVinSearch || !vinInfo) {
      return { brandMissing: false, modelMissing: false, confidence: 'none', alternatives: [] };
    }
    const brandMissing =
      vinInfo.brands.length > 0 && !carsData.some((c) => vinInfo.brands.includes(c.brand));
    // confidence === 'brand' значит, что модель/поколение из VIN не совпали ни с
    // одной карточкой: показаны все карточки марки, и это надо объяснить.
    const confidence = vinMatch?.confidence || 'none';
    const modelMissing = confidence === 'brand' && !brandMissing && vinInfo.brands.length > 0;
    return {
      brandMissing,
      modelMissing,
      confidence,
      alternatives: vinMatch?.alternatives || [],
    };
  }, [isVinSearch, vinInfo, carsData, vinMatch]);

  const handleSort = useCallback((key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: 'asc' };
    });
  }, []);

  const sortedCars = useMemo(() => {
    if (!sortConfig.key) return filteredCars;
    const { key, dir } = sortConfig;
    const mult = dir === 'asc' ? 1 : -1;
    return [...filteredCars].sort((a, b) => {
      if (key === 'model') {
        const aName = `${a.brand} ${a.family || ''} ${a.model}`.toLowerCase();
        const bName = `${b.brand} ${b.family || ''} ${b.model}`.toLowerCase();
        return aName.localeCompare(bName, 'ru') * mult;
      }
      if (key === 'years') {
        const aYear = parseInt(a.years?.match(/\d{4}/)?.[0] || '0', 10);
        const bYear = parseInt(b.years?.match(/\d{4}/)?.[0] || '0', 10);
        return (aYear - bYear) * mult;
      }
      if (key === 'timing') {
        const aChain = a.timing.toLowerCase().includes('цепь') ? 1 : 0;
        const bChain = b.timing.toLowerCase().includes('цепь') ? 1 : 0;
        return (aChain - bChain) * mult;
      }
      return 0;
    });
  }, [filteredCars, sortConfig]);

  // Sliced cars for progressive rendering (the table gets the same cap: 275
  // rows would mean ~14k DOM nodes and a ~400ms freeze when switching view)
  const displayedCars = useMemo(() => {
    return sortedCars.slice(0, visibleCount);
  }, [sortedCars, visibleCount]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + CARS_PER_PAGE, filteredCars.length));
  };

  const resetFilters = useCallback(() => {
    setSelectedBrand('');
    setSelectedFamily('');
    setSelectedEngine('');
    setSelectedYear('');
    setSearchQuery('');
    setActiveQuickFilter('all');
    showToast('Фильтры сброшены');
  }, [showToast]);

  const openBrandPicker = useCallback(() => {
    setBrandPickerRequest((value) => value + 1);
    scrollToSection('filters');
  }, []);

  // Кнопка «VIN» в шапке и в hero раскрывает inline-панель проверки VIN.
  const openVinPanel = useCallback(() => {
    setVinPanelRequest((value) => value + 1);
  }, []);

  const clearVinSearch = useCallback(() => setSearchQuery(''), []);
  const closeCompare = useCallback(() => setIsCompareOpen(false), []);
  const closeGarage = useCallback(() => setIsGarageOpen(false), []);

  const handleToggleCompare = useCallback((car) => {
    setCompareList((prev) => {
      const exists = prev.some((c) => c.id === car.id);
      if (exists) {
        showToast(`Удалено из сравнения: ${car.model}`);
        return prev.filter((c) => c.id !== car.id);
      } else {
        if (prev.length >= 3) {
          showToast('Максимум 3 авто для сравнения!');
          return prev;
        }
        showToast(`Добавлено к сравнению: ${car.model}`);
        return [...prev, car];
      }
    });
  }, [showToast]);

  // Set lookup instead of compareList.some() per card on every render
  const comparedIds = useMemo(() => new Set(compareList.map((c) => c.id)), [compareList]);

  const handleRemoveFromCompare = useCallback((id) => {
    setCompareList((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleClearCompare = useCallback(() => {
    setCompareList([]);
    showToast('Список сравнения очищен');
  }, [showToast]);

  const handleSelectFromCompare = useCallback((car) => {
    setIsCompareOpen(false);
    setSelectedCar(car);
  }, []);

  const garageCars = useMemo(
    () =>
      garageIds
        .map((id) => carsData.find((car) => String(car.id) === String(id)))
        .filter(Boolean),
    [garageIds, carsData]
  );

  const handleToggleGarage = useCallback((car) => {
    const inGarage = isInGarage(car.id);
    toggleGarage(car);
    showToast(inGarage ? `Убрано из гаража: ${car.model}` : `В гараже: ${car.model}`);
  }, [isInGarage, toggleGarage, showToast]);

  const handleRemoveFromGarage = useCallback((id) => {
    const car = carsData.find((item) => String(item.id) === String(id));
    removeFromGarage(id);
    if (car) showToast(`Убрано из гаража: ${car.model}`);
  }, [carsData, removeFromGarage, showToast]);

  const handleClearGarage = useCallback(() => {
    clearGarage();
    showToast('Гараж очищен');
  }, [clearGarage, showToast]);

  const handleSelectFromGarage = useCallback(
    (car) => {
      setIsGarageOpen(false);
      handleSelectCar(car, 'plugs');
    },
    [handleSelectCar]
  );

  const hasActiveFilters = Boolean(
    selectedBrand || selectedFamily || selectedEngine || selectedYear || searchQuery || activeQuickFilter !== 'all'
  );

  return (
    <div className="relative flex flex-col min-h-screen font-sans selection:bg-amberGold-500/30">
      
      {/* Hardware-accelerated ambient background and light depth */}
      <div className="ambient-bg" />
      <AmbientSky theme={theme} />

      {themeSweep && <span aria-hidden="true" className="theme-sweep" />}

      {/* Toast popup */}
      <Toast message={toastMessage} visible={isToastVisible} />

      {/* Global Header */}
      <Header
        viewMode={viewMode}
        setViewMode={setViewMode}
        compareList={compareList}
        setIsCompareOpen={setIsCompareOpen}
        onOpenGuide={openGuide}
        onOpenVin={openVinPanel}
        needsBrand={catalogLocked && dataState !== 'error'}
        onOpenBrandPicker={openBrandPicker}
        theme={theme}
        onToggleTheme={toggleTheme}
        winterMode={winterMode}
        setWinterMode={setWinterMode}
        garageCount={garageIds.length}
        setIsGarageOpen={setIsGarageOpen}
      />

      {/* Hero: фото-слайдер во весь экран, оффер и inline-проверка VIN */}
      <Hero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        carsData={carsData}
        totalCars={carsData.length}
        filteredCount={filteredCars.length}
        vinInfo={isVinSearch ? vinInfo : null}
        vinLoading={vinLoading}
        vinPanelRequest={vinPanelRequest}
      />

      {/* Guided vehicle picker: шаги «Марка → Модель → Двигатель → Год» */}
      <section
        id="filters"
        aria-label="Подбор автомобиля"
        className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-4 pt-2 sm:px-6 sm:pt-3 lg:px-8"
      >
        <PickerHint
          open={dataState === 'ready' && catalogLocked}
          brandCount={brands.length}
          totalCars={carsData.length}
          onOpenVin={openVinPanel}
        />
        <VehiclePicker
          carsData={carsData}
          brands={brands}
          families={families}
          engines={engines}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          selectedFamily={selectedFamily}
          setSelectedFamily={setSelectedFamily}
          selectedEngine={selectedEngine}
          setSelectedEngine={setSelectedEngine}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          filteredCount={filteredCars.length}
          needsBrand={catalogLocked}
          brandPickerRequest={brandPickerRequest}
          resetFilters={resetFilters}
        />
      </section>

      {/* Каталог монтируется, когда марка выбрана или активен поиск/VIN.
          Пока каталог заперт, над подбором показывается только подсказка. */}
      {(!catalogLocked || dataState === 'error') && (
      <main
        id="catalog"
        className="relative z-10 mx-auto w-full max-w-7xl flex-1 scroll-mt-20 px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8"
      >
        {dataState !== 'error' && (
          <FilterBar
            activeQuickFilter={activeQuickFilter}
            setActiveQuickFilter={setActiveQuickFilter}
            filteredCount={filteredCars.length}
            totalCars={carsData.length}
            hasActiveFilters={hasActiveFilters}
            resetFilters={resetFilters}
          />
        )}

        {/* VIN Decoder Result Banner */}
        {isVinSearch && vinInfo && (
          <Reveal delay={40}>
            <VinDecodeBanner
              vinInfo={vinInfo}
              loading={vinLoading}
              brandMissing={vinDecodeHints.brandMissing}
              modelMissing={vinDecodeHints.modelMissing}
              confidence={vinDecodeHints.confidence}
              alternatives={vinDecodeHints.alternatives}
              matchCount={filteredCars.length}
              onClear={clearVinSearch}
            />
          </Reveal>
        )}

        {/* Quick Result Summary when narrowed down to 1 exact car */}
        {dataState === 'ready' && !catalogLocked && filteredCars.length === 1 && (
          <QuickResultBanner
            car={filteredCars[0]}
            winterMode={winterMode}
            onOpenModal={handleSelectCar}
            onCopyClient={copyToClipboard}
          />
        )}

        {/* Results Container */}
        {dataState === 'error' ? (
          <div className="py-20 glass-card rounded-2xl p-8 text-center border border-white/10 flex flex-col items-center justify-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amberGold-500/10 text-amberGold-400">
              ⚠️
            </div>
            <h3 className="text-xl font-bold">Не удалось загрузить каталог</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
              Проверьте подключение к сети и обновите страницу — база версий загружается отдельным файлом.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-amberGold-500 hover:bg-amberGold-400 text-slate-950 transition-colors cursor-pointer"
            >
              Обновить страницу
            </button>
          </div>
        ) : dataState === 'loading' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="glass-card rounded-2xl p-5 h-[390px] animate-pulse border border-slate-200 dark:border-white/10"
              >
                <div className="flex gap-2 mb-4">
                  <div className="h-5 w-16 rounded-md bg-slate-200 dark:bg-white/10" />
                  <div className="h-5 w-20 rounded-md bg-slate-200 dark:bg-white/10" />
                </div>
                <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-white/10 mb-4" />
                <div className="h-9 w-full rounded-lg bg-slate-200 dark:bg-white/10 mb-3" />
                <div className="h-9 w-full rounded-lg bg-slate-200 dark:bg-white/10 mb-3" />
                <div className="h-9 w-full rounded-lg bg-slate-200 dark:bg-white/10" />
              </div>
            ))}
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="py-20 glass-card rounded-2xl p-8 text-center border border-white/10 flex flex-col items-center justify-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amberGold-500/10 text-amberGold-400">
              🔍
            </div>
            <h3 className="text-xl font-bold">
              По вашему запросу модификаций не найдено
            </h3>
            <p className="text-sm text-slate-400 max-w-md">
              Попробуйте изменить запрос или сбросить фильтры марки и двигателя.
            </p>
            <button
              onClick={resetFilters}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-amberGold-500 hover:bg-amberGold-400 text-slate-950 transition-colors cursor-pointer"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedCars.map((car, index) => (
                <CardReveal key={car.id} index={index} className="h-full">
                  <CarCard
                    car={car}
                    onSelectCar={handleSelectCar}
                    onToggleCompare={handleToggleCompare}
                    isCompared={comparedIds.has(car.id)}
                    onToggleGarage={handleToggleGarage}
                    isInGarage={isInGarage(car.id)}
                    winterMode={winterMode}
                    searchQuery={isVinSearch ? '' : deferredQuery}
                    onCopyText={copyToClipboard}
                  />
                </CardReveal>
              ))}
            </div>

            {/* Load more progressive button */}
            {visibleCount < filteredCars.length && (
              <div className="flex flex-col items-center justify-center gap-2 py-4">
                <button
                  onClick={handleLoadMore}
                  className="btn-shine px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-amberGold-500 hover:text-slate-950 text-white border border-white/15 hover:border-amberGold-400 shadow-lg transition-colors cursor-pointer"
                >
                  Показать еще ({filteredCars.length - visibleCount} осталось)
                </button>
                <span className="text-xs text-slate-400 font-sans">
                  Отображено {displayedCars.length} из {filteredCars.length} версий
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <TableView
              cars={displayedCars}
              onSelectCar={setSelectedCar}
              onToggleCompare={handleToggleCompare}
              compareList={compareList}
              onCopyText={copyToClipboard}
              winterMode={winterMode}
              searchQuery={isVinSearch ? '' : deferredQuery}
              sortConfig={sortConfig}
              onSort={handleSort}
            />

            {/* Same progressive loading as the card grid */}
            {visibleCount < filteredCars.length && (
              <div className="flex flex-col items-center justify-center gap-2 pb-4">
                <button
                  onClick={handleLoadMore}
                  className="btn-shine px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-amberGold-500 hover:text-slate-950 text-white border border-white/15 hover:border-amberGold-400 shadow-lg transition-colors cursor-pointer"
                >
                  Показать еще ({filteredCars.length - visibleCount} осталось)
                </button>
                <span className="text-xs text-slate-500 font-sans">
                  Отображено {displayedCars.length} из {filteredCars.length} версий
                </span>
              </div>
            )}
          </div>
        )}

      </main>
      )}

      {/* Floating Scroll to Top button with live percent */}
      <ScrollToTop />

      {/* Car Detail Modal (lazy chunk, prefetched while idle) */}
      <Suspense fallback={null}>
        <CarDetailModal
          car={selectedCar}
          initialTab={selectedCarTab}
          onClose={handleCloseCar}
          onCopyText={copyToClipboard}
          winterMode={winterMode}
          onToggleGarage={handleToggleGarage}
          isInGarage={selectedCar ? isInGarage(selectedCar.id) : false}
        />
        <SparkPlugGuideModal isOpen={isGuideOpen} onClose={closeGuide} />
      </Suspense>

      {/* Side-by-side Compare Drawer */}
      <CompareDrawer
        isOpen={isCompareOpen}
        onClose={closeCompare}
        compareList={compareList}
        onRemoveFromCompare={handleRemoveFromCompare}
        onClearCompare={handleClearCompare}
        onSelectCar={handleSelectFromCompare}
        onCopyText={copyToClipboard}
      />

      {/* «Мой гараж»: сохранённые авто из localStorage */}
      <GarageDrawer
        isOpen={isGarageOpen}
        onClose={closeGarage}
        cars={garageCars}
        onRemove={handleRemoveFromGarage}
        onClear={handleClearGarage}
        onSelectCar={handleSelectFromGarage}
        onCopyText={copyToClipboard}
      />

      {/* Footer */}
      <Footer totalCars={carsData.length} />

    </div>
  );
}
