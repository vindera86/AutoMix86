import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Жидкое стекло: подсветка перетекает с одной кнопки на другую.
 * Позиция считается по DOM (offsetLeft/offsetWidth), поэтому работает
 * с кнопками разной ширины и на любом языке. Двигаются только transform
 * и width — это композитный слой, без перерисовки текста.
 */
export default function LiquidTabs({
  items,
  value,
  onChange,
  ariaLabel = '',
  className = '',
  size = 'md',
  wrap = false,
  showLabels = true,
}) {
  const wrapRef = useRef(null);
  const [box, setBox] = useState(null);

  const measure = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const active = el.querySelector('[data-tab-active="true"]');
    if (!active) {
      setBox(null);
      return;
    }
    setBox({
      x: active.offsetLeft,
      y: active.offsetTop,
      w: active.offsetWidth,
      h: active.offsetHeight,
    });
  }, []);

  useLayoutEffect(() => {
    // Два кадра: первый — после смены класса, второй — после возможного
    // переноса строк на узком экране.
    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [measure, value, items]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener('resize', measure);
    const onFonts = () => measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onFonts).catch(() => {});
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  const handlePointer = (e) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--lm-x', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--lm-y', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const resetPointer = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.setProperty('--lm-x', '50%');
    el.style.setProperty('--lm-y', '50%');
  };

  return (
    <div
      ref={wrapRef}
      role="tablist"
      aria-label={ariaLabel}
      onPointerMove={handlePointer}
      onPointerLeave={resetPointer}
      data-size={size}
      data-wrap={wrap ? 'true' : 'false'}
      className={`liquid ${className}`}
    >
      {box && (
        <>
          <span
            aria-hidden="true"
            className="liquid-pill-glow"
            style={{ width: box.w, height: box.h, transform: `translate3d(${box.x}px, ${box.y}px, 0)` }}
          />
          <span
            aria-hidden="true"
            className="liquid-pill"
            style={{ width: box.w, height: box.h, transform: `translate3d(${box.x}px, ${box.y}px, 0)` }}
          />
        </>
      )}

      {items.map((item) => {
        const Icon = item.icon;
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-tab-active={active ? 'true' : 'false'}
            onClick={(e) => {
              // Вкладки живут и внутри кликабельных карточек: событие не должно
              // всплывать в родителя и открывать техкарту вместо смены вкладки.
              e.stopPropagation();
              onChange?.(item.id);
            }}
            onKeyDown={(e) => {
              // Стрелки/Enter обслуживают сами вкладки, а Esc должен дойти до
              // диалога: внутри модалок он закрывает окно.
              if (e.key !== 'Escape') e.stopPropagation();
            }}
            className={`liquid-tab ${active ? 'is-active' : ''}`}
            title={item.title || item.label}
          >
            {Icon && <Icon className="liquid-tab-icon" aria-hidden="true" />}
            {showLabels && item.label && <span className="liquid-tab-label">{item.label}</span>}
            {item.badge ? <span className="liquid-tab-badge">{item.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
