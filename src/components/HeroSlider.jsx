import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

// Реальные студийные снимки из public/assets: по одному на класс кузова.
// Позиция object-position держит автомобиль в правой/центральной части кадра,
// пока слева поверх затемнения лежит текст оффера.
export const HERO_SLIDES = [
  { src: 'assets/hero/car-hero.webp', pos: '64% 50%', label: 'Кроссовер в тёплом и холодном свете' },
  { src: 'assets/cars/suv.jpg', pos: '62% 50%', label: 'Кроссовер в бирюзовом свете' },
  { src: 'assets/cars/sedan.jpg', pos: '60% 50%', label: 'Серебристый седан' },
  { src: 'assets/cars/hatch.jpg', pos: '58% 50%', label: 'Красный хэтчбек' },
  { src: 'assets/cars/van.jpg', pos: '58% 50%', label: 'Белый фургон' },
];

export const AUTO_ADVANCE_MS = 6500;
const SLIDE_FADE_MS = 950;

const pad = (value) => String(value).padStart(2, '0');

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  );
}

/**
 * Состояние фонового слайдера первого экрана: автопрокрутка с паузой
 * (кнопка, наведение, вне экрана, фоновая вкладка), стрелки, точки, свайп.
 */
export function useHeroSlider(count) {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [stamp, setStamp] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  const sectionRef = useRef(null);
  const touchRef = useRef(null);
  const remainingRef = useRef(AUTO_ADVANCE_MS);
  const runIdRef = useRef(0);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return undefined;
    const sync = (event) => setReduced(event.matches);
    if (media.addEventListener) media.addEventListener('change', sync);
    else media.addListener?.(sync);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', sync);
      else media.removeListener?.(sync);
    };
  }, []);

  const go = useCallback(
    (target) => {
      if (count < 2) return;
      const normalized = ((target % count) + count) % count;
      if (normalized === index) return;
      remainingRef.current = AUTO_ADVANCE_MS;
      runIdRef.current += 1;
      setPrev(index);
      setStamp((value) => value + 1);
      setIndex(normalized);
    },
    [count, index]
  );

  const goPrev = useCallback(() => go(index - 1), [go, index]);
  const goNext = useCallback(() => go(index + 1), [go, index]);
  const goTo = useCallback((i) => go(i), [go]);
  const togglePause = useCallback(() => setPaused((value) => !value), []);

  // Снимаем уходящий кадр после завершения плавного перехода.
  useEffect(() => {
    if (prev < 0) return undefined;
    const timer = window.setTimeout(() => setPrev(-1), reduced ? 0 : SLIDE_FADE_MS + 90);
    return () => window.clearTimeout(timer);
  }, [prev, stamp, reduced]);

  // Не крутим таймер, когда первый экран вне вьюпорта.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.06 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // И в фоновой вкладке тоже.
  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const blocked = count < 2 || reduced || paused || hovered || !inView || !pageVisible;

  useEffect(() => {
    if (blocked) return undefined;
    const runId = runIdRef.current;
    const budget = Math.max(0, remainingRef.current);
    const startedAt = performance.now();
    let expired = false;
    const timer = window.setTimeout(() => {
      expired = true;
      go(index + 1);
    }, budget);
    return () => {
      window.clearTimeout(timer);
      if (!expired && runId === runIdRef.current) {
        remainingRef.current = Math.max(0, budget - (performance.now() - startedAt));
      }
    };
  }, [blocked, index, stamp, go]);

  const onPointerEnter = useCallback((event) => {
    if (event.pointerType === 'mouse') setHovered(true);
  }, []);
  const onPointerLeave = useCallback((event) => {
    if (event.pointerType === 'mouse') setHovered(false);
  }, []);

  const onTouchStart = useCallback((event) => {
    const touch = event.touches[0];
    if (touch) touchRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);
  const onTouchEnd = useCallback(
    (event) => {
      const start = touchRef.current;
      touchRef.current = null;
      if (!start) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      const step = dx < 0 ? 1 : -1;
      go(index + step);
    },
    [go, index]
  );

  return {
    sectionRef,
    index,
    prev,
    stamp,
    reduced,
    paused,
    blocked,
    goPrev,
    goNext,
    goTo,
    togglePause,
    onPointerEnter,
    onPointerLeave,
    onTouchStart,
    onTouchEnd,
  };
}

/** Фоновые кадры: стопка изображений с плавной сменой opacity. */
export default React.memo(function HeroSlider({ slides = HERO_SLIDES, index = 0, prev = -1 }) {
  return (
    <div className="hero-slider" aria-hidden="true">
      {slides.map((slide, i) => {
        const isActive = i === index;
        const isPrev = i === prev && !isActive;
        return (
          <div
            key={slide.src}
            className={`hero-slide${isActive ? ' is-active' : ''}${isPrev ? ' is-prev' : ''}`}
          >
            <img
              src={slide.src}
              alt=""
              className="hero-slide-img"
              style={{ objectPosition: slide.pos }}
              loading="eager"
              decoding="async"
              fetchpriority={i === 0 ? 'high' : 'low'}
              draggable="false"
            />
          </div>
        );
      })}
    </div>
  );
});

/** Управление слайдером: счётчик, точки с прогрессом, пауза, стрелки. */
export const HeroSliderControls = React.memo(function HeroSliderControls({
  slides = HERO_SLIDES,
  index = 0,
  stamp = 0,
  reduced = false,
  paused = false,
  blocked = false,
  onPrev,
  onNext,
  onSelect,
  onTogglePause,
}) {
  const count = slides.length;
  const stateClass = `${blocked ? ' is-paused' : ''}${reduced ? ' is-reduced' : ''}`;

  const frames = useMemo(
    () =>
      slides.map((slide, i) => (
        <button
          key={slide.src}
          type="button"
          className={`hero-dot${i === index ? ' is-active' : ''}`}
          onClick={() => onSelect?.(i)}
          aria-label={`Слайд ${i + 1} из ${count}: ${slide.label}`}
          aria-current={i === index ? 'true' : undefined}
          title={slide.label}
        >
          <span className="hero-dot-track">
            <i
              key={i === index ? `hero-dot-${index}-${stamp}` : `hero-dot-${i}`}
              style={i === index ? { animationDuration: `${AUTO_ADVANCE_MS}ms` } : undefined}
            />
          </span>
        </button>
      )),
    [slides, index, stamp, count, onSelect]
  );

  if (count < 2) return null;

  return (
    <div
      className={`hero-controls${stateClass}`}
      role="group"
      aria-label="Управление слайдером первого экрана"
    >
      <div className="hero-controls-main">
        <span className="hero-slider-count" aria-hidden="true">
          {pad(index + 1)}
          <span>/ {pad(count)}</span>
        </span>
        <div className="hero-dots" role="group" aria-label="Слайды">
          {frames}
        </div>
      </div>
      <div className="hero-arrows">
        {!reduced && (
          <button
            type="button"
            className="hero-arrow"
            onClick={onTogglePause}
            aria-label={paused ? 'Запустить автопрокрутку' : 'Остановить автопрокрутку'}
            aria-pressed={paused}
            title={paused ? 'Запустить' : 'Пауза'}
          >
            {paused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
        <button
          type="button"
          className="hero-arrow"
          onClick={onPrev}
          aria-label="Предыдущий слайд"
          title="Предыдущий"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hero-arrow"
          onClick={onNext}
          aria-label="Следующий слайд"
          title="Следующий"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
});
