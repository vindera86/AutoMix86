import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CornerDownLeft,
  Loader2,
  ScanLine,
  SearchX,
  ShieldCheck,
  X,
} from 'lucide-react';
import { scrollToSection } from '../utils/scrollToSection';
import HeroSlider, {
  HERO_SLIDES,
  HeroSliderControls,
  useHeroSlider,
} from './HeroSlider';

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

const configWord = (n) => plural(n, 'конфигурация', 'конфигурации', 'конфигураций');
const brandWord = (n) => plural(n, 'марка', 'марки', 'марок');

/**
 * Первый экран: большое фото автомобиля во весь фон (слайдер из пяти
 * студийных кадров), поверх — оффер, CTA и статы из каталога. Обычное поле
 * поиска убрано: его роль выполняет пошаговый VehiclePicker ниже, а по кнопке
 * «Проверить VIN» раскрывается inline-панель с живым декодированием.
 */
export default React.memo(function Hero({
  searchQuery,
  setSearchQuery,
  carsData = [],
  totalCars = 0,
  filteredCount = 0,
  vinInfo = null,
  vinLoading = false,
  vinPanelRequest = 0,
}) {
  const rawQuery = searchQuery.trim();
  const hasQuery = rawQuery.length > 0;
  // Если запрос пришёл из URL (?q=...), сразу показываем панель VIN.
  const [vinOpen, setVinOpen] = useState(() => hasQuery);
  const inputRef = useRef(null);
  const focusTimerRef = useRef(0);

  const slider = useHeroSlider(HERO_SLIDES.length);

  const focusInputLater = useCallback((delay = 380) => {
    window.clearTimeout(focusTimerRef.current);
    focusTimerRef.current = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, delay);
  }, []);

  useEffect(() => () => window.clearTimeout(focusTimerRef.current), []);

  // Навигация «VIN» из шапки: раскрываем панель, доскролливаем и фокусируем поле.
  useEffect(() => {
    if (!vinPanelRequest) return undefined;
    setVinOpen(true);
    const raf = requestAnimationFrame(() => scrollToSection('vin-check'));
    focusInputLater(420);
    return () => cancelAnimationFrame(raf);
  }, [vinPanelRequest, focusInputLater]);

  const openVin = () => {
    if (vinOpen) {
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    setVinOpen(true);
    window.requestAnimationFrame(() => scrollToSection('vin-check'));
    focusInputLater(380);
  };

  const closeVin = () => {
    window.clearTimeout(focusTimerRef.current);
    setVinOpen(false);
    if (searchQuery) setSearchQuery('');
  };

  const onVinKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (rawQuery) scrollToSection('catalog');
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (searchQuery) {
        setSearchQuery('');
        inputRef.current?.focus({ preventScroll: true });
      } else {
        closeVin();
      }
    }
  };

  const brandCount = useMemo(
    () => new Set(carsData.map((c) => c.brand).filter(Boolean)).size,
    [carsData]
  );

  const stats = [
    { value: totalCars || '—', label: configWord(totalCars) },
    { value: brandCount || '—', label: brandWord(brandCount) },
    { value: 'VIN', label: 'проверка номера' },
    { value: '−40 °C', label: 'климат ХМАО' },
  ];

  // Живой статус под полем: что распознали и сколько карточек подходит.
  let statusTone = 'idle';
  let statusIcon = <ScanLine className="h-4 w-4" aria-hidden="true" />;
  let statusTitle = 'Ожидание VIN или номера кузова';
  let statusText =
    'Введите 17 символов VIN или номер рамы японского авто — результаты появятся сразу.';

  if (hasQuery) {
    // Локальный декодер отвечает мгновенно. Если марка уже распознана, не
    // держим статус в «Декодируем…», пока NHTSA уточняет данные онлайн.
    if (vinLoading && !(vinInfo && vinInfo.brands?.length > 0)) {
      statusTone = 'loading';
      statusIcon = <Loader2 className="vin-spin h-4 w-4" aria-hidden="true" />;
      statusTitle = 'Декодируем номер…';
      statusText = 'Проверяем WMI, год и модель по локальной базе и NHTSA vPIC.';
    } else if (vinInfo) {
      if (vinInfo.brands?.length > 0) {
        statusTone = filteredCount > 0 ? 'ok' : 'warn';
        statusIcon =
          filteredCount > 0 ? (
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ) : (
            <SearchX className="h-4 w-4" aria-hidden="true" />
          );
        statusTitle = `${vinInfo.brands.join(' / ')}${
          vinInfo.modelHint ? ` · ${vinInfo.modelHint}` : ''
        }`;
        const meta = [
          vinInfo.year ? `${vinInfo.year}${vinInfo.yearAlt ? ` / ${vinInfo.yearAlt}` : ''} г.` : '',
          vinInfo.displacement,
          vinInfo.plant,
        ].filter(Boolean);
        const countText =
          filteredCount > 0
            ? `Подходит ${filteredCount} ${configWord(filteredCount)}.`
            : 'Подходящих карточек в каталоге нет.';
        const onlineNote = vinLoading ? 'Сверяем с NHTSA vPIC…' : '';
        statusText = [meta.join(' · '), countText, onlineNote].filter(Boolean).join(' ');
      } else {
        statusTone = 'warn';
        statusIcon = <SearchX className="h-4 w-4" aria-hidden="true" />;
        statusTitle = 'Марка не распознана';
        statusText =
          'Проверьте символы (без I, O, Q) или введите номер кузова вида ACV40-0123456.';
      }
    } else if (rawQuery.length < 2) {
      statusTitle = 'Введите ещё символы…';
      statusText = 'Минимум два символа, для VIN — 17 знаков или номер рамы.';
    } else if (filteredCount > 0) {
      statusTone = 'ok';
      statusIcon = <ShieldCheck className="h-4 w-4" aria-hidden="true" />;
      statusTitle = `Найдено ${filteredCount} ${configWord(filteredCount)}`;
      statusText = 'Совпадения по запросу — откройте каталог, чтобы посмотреть карточки.';
    } else {
      statusTone = 'warn';
      statusIcon = <SearchX className="h-4 w-4" aria-hidden="true" />;
      statusTitle = 'Ничего не найдено';
      statusText = 'Проверьте номер или уточните запрос.';
    }
  }

  return (
    <section
      id="home"
      ref={slider.sectionRef}
      className="hero-home relative isolate z-20 overflow-hidden"
      onPointerEnter={slider.onPointerEnter}
      onPointerLeave={slider.onPointerLeave}
      onTouchStart={slider.onTouchStart}
      onTouchEnd={slider.onTouchEnd}
    >
      <HeroSlider slides={HERO_SLIDES} index={slider.index} prev={slider.prev} />
      <span className="hero-shade" aria-hidden="true" />

      <div className="hero-inner relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pb-12 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-20">
        <div className="hero-row">
          <div className="hero-copy min-w-0">
            <span className="eyebrow ui-fade-up">
              <span className="h-1.5 w-1.5 rounded-full bg-amberGold-500" aria-hidden="true" />
              Каталог запчастей · РФ и ХМАО
            </span>

            <h1
              className="ui-fade-up mt-3 text-[32px] font-black leading-[1.06] tracking-tight text-[color:var(--text-primary)] sm:mt-4 sm:text-[42px] lg:text-[56px]"
              style={{ animationDelay: '60ms' }}
            >
              Точность начинается
              <br className="hidden sm:block" /> с{' '}
              <span className="hero-accent">правильного подбора</span>
            </h1>

            <p
              className="hero-lead ui-fade-up mt-3 max-w-xl text-[14px] leading-relaxed sm:mt-4 sm:text-base"
              style={{ animationDelay: '110ms' }}
            >
              Свечи, ремни, ролики, ГРМ, катушки, бронепровода и дворники — отдельно
              и готовыми комплектами. Артикулы и интервалы замены для ХМАО.
            </p>

            <div className="ui-fade-up hero-cta mt-6 sm:mt-7" style={{ animationDelay: '160ms' }}>
              <button
                type="button"
                onClick={() => scrollToSection('filters')}
                className="btn-primary btn-shine"
              >
                Подобрать по авто
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={openVin}
                className={`btn-secondary${vinOpen ? ' is-active' : ''}`}
                aria-expanded={vinOpen}
                aria-controls="vin-panel"
              >
                <ScanLine className="h-4 w-4 text-frost-400" aria-hidden="true" />
                Проверить VIN
              </button>
            </div>

            <dl
              className="ui-fade-up mt-6 grid grid-cols-4 gap-x-3 sm:mt-8 sm:gap-x-6"
              style={{ animationDelay: '220ms' }}
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="hero-stat-value font-sans text-base font-bold leading-none sm:text-xl">
                    {s.value}
                  </dt>
                  <dd className="hero-stat-label mt-1 text-[11px] leading-tight sm:mt-1.5 sm:text-[12px]">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <HeroSliderControls
            slides={HERO_SLIDES}
            index={slider.index}
            stamp={slider.stamp}
            reduced={slider.reduced}
            paused={slider.paused}
            blocked={slider.blocked}
            onPrev={slider.goPrev}
            onNext={slider.goNext}
            onSelect={slider.goTo}
            onTogglePause={slider.togglePause}
          />
        </div>

        {/* Inline-панель проверки VIN: раскрывается по кнопке, живёт без перезагрузки */}
        <div id="vin-check" className={`vin-shell${vinOpen ? ' is-open' : ''}`} aria-hidden={!vinOpen}>
          <div className="vin-panel-clip">
            <div
              id="vin-panel"
              className={`vin-panel glass-panel${vinLoading ? ' is-loading' : ''}`}
              role="region"
              aria-label="Проверка по VIN или номеру кузова"
            >
              <div className="vin-panel-head">
                <div className="min-w-0">
                  <span className="vin-kicker">
                    <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                    VIN / номер кузова
                  </span>
                  <h2 className="vin-title">
                    Введите номер — покажем подходящие конфигурации
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeVin}
                  className="vin-close"
                  aria-label="Закрыть проверку VIN"
                  title="Закрыть"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="vin-body">
                <div
                  className={`vin-field${hasQuery ? ' has-value' : ''}${
                    vinLoading ? ' is-loading' : ''
                  }`}
                >
                  <ScanLine className="vin-field-icon" aria-hidden="true" />
                  <input
                    id="vin-input"
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    onKeyDown={onVinKeyDown}
                    placeholder="Например, XTA210990M1234567 или ACV40-0123456"
                    aria-label="VIN или номер кузова для проверки"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck="false"
                    className="vin-input"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        inputRef.current?.focus({ preventScroll: true });
                      }}
                      className="vin-field-clear"
                      aria-label="Очистить VIN"
                      title="Очистить"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="vin-field-enter" aria-hidden="true">
                      <CornerDownLeft className="h-3 w-3" />
                      Enter
                    </span>
                  )}
                  <span className="vin-scanline" aria-hidden="true" />
                </div>

                <div
                  className={`vin-status vin-status--${statusTone}`}
                  role="status"
                  aria-live="polite"
                >
                  <span className="vin-status-icon" aria-hidden="true">
                    {statusIcon}
                  </span>
                  <div className="min-w-0">
                    <p className="vin-status-title">{statusTitle}</p>
                    <p className="vin-status-text">{statusText}</p>
                  </div>
                  {hasQuery && statusTone !== 'loading' && filteredCount > 0 && (
                    <button
                      type="button"
                      className="vin-status-cta"
                      onClick={() => scrollToSection('catalog')}
                    >
                      В каталог
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <p className="vin-foot">
                Распознаём WMI, год и модель офлайн; для мировых VIN уточняем через
                NHTSA vPIC. Для японских авто подойдёт номер кузова вида ACV40-0123456.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
