import React, { useEffect, useRef, useState } from 'react';

/**
 * Scroll reveal with one shared IntersectionObserver for the whole page.
 * Elements animate once, then unobserve, so scrolling stays cheap.
 */

let sharedObserver = null;
const pending = new Map();

function getObserver() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const notify = pending.get(entry.target);
          if (notify) notify();
          pending.delete(entry.target);
          sharedObserver.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
    );
  }
  return sharedObserver;
}

export default function Reveal({
  as: Tag = 'div',
  delay = 0,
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

    const observer = getObserver();
    if (!observer) {
      setShown(true);
      return undefined;
    }

    pending.set(el, () => setShown(true));
    observer.observe(el);

    return () => {
      pending.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
