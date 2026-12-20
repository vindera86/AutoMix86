import React, { useEffect, useRef, useState } from 'react';

/**
 * Появление карточек каталога при скролле.
 *
 * Один общий IntersectionObserver на всю страницу: как только карточка
 * входит в зону видимости, она разворачивается из-под наклона («раздача
 * карт» — чётные карты слева, нечётные справа) и больше не наблюдается.
 * Анимируются только transform и opacity, чтобы не нагружать слабые ПК.
 */

let cardObserver = null;
const waiting = new Map();

function getCardObserver() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  if (!cardObserver) {
    cardObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const reveal = waiting.get(entry.target);
          if (reveal) reveal();
          waiting.delete(entry.target);
          cardObserver.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -9% 0px', threshold: 0.08 }
    );
  }
  return cardObserver;
}

export default function CardReveal({
  index = 0,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setShown(true);
      return undefined;
    }
    const observer = getCardObserver();
    if (!observer) {
      setShown(true);
      return undefined;
    }
    waiting.set(el, () => setShown(true));
    observer.observe(el);
    return () => {
      waiting.delete(el);
      observer.unobserve(el);
    };
  }, []);

  const side = index % 2 === 0 ? 'l' : 'r';
  const delay = (index % 3) * 60;

  return (
    <div
      ref={ref}
      className={`card-reveal card-reveal--${side}${shown ? ' is-in' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
