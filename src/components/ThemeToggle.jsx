import React from 'react';
import { Sun, Moon } from 'lucide-react';

/**
 * День / ночь: тумблер со стеклянной ручкой.
 * Ручка едет по пружинной кривой, иконки меняются вращением,
 * фон и звёзды перетекают за 0.5 с. Только transform/opacity.
 */
export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Переключить на дневную тему' : 'Переключить на ночную тему'}
      title={isDark ? 'Дневная тема' : 'Ночная тема'}
      onClick={onToggle}
      data-keep-dark={isDark ? 'true' : undefined}
      className={`theme-switch ${isDark ? '' : 'is-light'} ${className}`}
    >
      <span className="theme-switch-stars" aria-hidden="true" />
      <span className="theme-switch-sky" aria-hidden="true" />
      <span className="theme-knob" aria-hidden="true">
        <Sun className="theme-sun" />
        <Moon className="theme-moon" />
      </span>
    </button>
  );
}
