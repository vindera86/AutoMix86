import React from 'react';
import { Sun, Moon } from 'lucide-react';

/**
 * Serene cold-blue glassmorphic Day / Night theme toggle.
 * Pure CSS transitions on GPU-composited properties (transform/opacity):
 * no animation runtime in the main bundle.
 */
export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Переключить на дневную тему' : 'Переключить на ночную тему'}
      title={isDark ? 'Переключить на дневную тему' : 'Переключить на ночную тему'}
      onClick={onToggle}
      data-keep-dark={isDark ? 'true' : undefined}
      className={`group relative inline-flex items-center w-[62px] h-[32px] p-[3px] rounded-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 transition-colors duration-500 overflow-hidden ${
        isDark
          ? 'bg-gradient-to-r from-[#0b172e] via-[#122647] to-[#1b3660] border border-[#60a5fa]/25 shadow-[inset_0_1px_2px_rgba(147,197,253,0.14),0_4px_14px_-4px_rgba(2,6,23,0.65)]'
          : 'bg-gradient-to-r from-[#e0f2fe] via-[#bae6fd] to-[#93c5fd] border border-[#38bdf8]/45 shadow-[inset_0_1px_3px_rgba(255,255,255,0.85),0_4px_14px_-4px_rgba(14,165,233,0.28)]'
      } ${className}`}
    >
      {/* Subtle ambient glow inside track */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500 ${
          isDark
            ? 'opacity-100 bg-[radial-gradient(circle_at_75%_50%,rgba(96,165,250,0.22),transparent_65%)]'
            : 'opacity-100 bg-[radial-gradient(circle_at_25%_50%,rgba(255,255,255,0.75),transparent_65%)]'
        }`}
      />

      {/* Serene micro-stars (night) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2 top-2 w-1 h-1 rounded-full bg-sky-200 transition-opacity duration-500 ${
          isDark ? 'opacity-90' : 'opacity-0'
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-[18px] bottom-2 w-0.5 h-0.5 rounded-full bg-sky-100 transition-opacity duration-500 ${
          isDark ? 'opacity-80' : 'opacity-0'
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-3.5 top-1.5 w-0.5 h-0.5 rounded-full bg-white transition-opacity duration-500 ${
          isDark ? 'opacity-75' : 'opacity-0'
        }`}
      />

      {/* Soft drifting cloud (day) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 flex items-end transition-opacity duration-500 ${
          isDark ? 'opacity-0' : 'opacity-90'
        }`}
      >
        <span className="w-3.5 h-2 rounded-full bg-white/85 shadow-[0_1px_3px_rgba(14,165,233,0.2)]" />
        <span className="-ml-2 mb-0.5 w-2 h-2 rounded-full bg-white/95" />
      </span>

      {/* Frosted Glass Sliding Thumb */}
      <span
        aria-hidden="true"
        className={`relative z-10 flex items-center justify-center w-[24px] h-[24px] rounded-full backdrop-blur-md transition-[transform,background-color,border-color] duration-300 ease-out ${
          isDark
            ? 'translate-x-[30px] bg-gradient-to-b from-[#2a4a7f]/90 to-[#162a4d]/95 border border-[#93c5fd]/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_2px_8px_rgba(2,6,23,0.55)]'
            : 'translate-x-0 bg-gradient-to-b from-white/95 to-[#f0f9ff]/90 border border-white shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_2px_8px_rgba(14,116,144,0.22)]'
        }`}
      >
        <span className="relative flex items-center justify-center w-3.5 h-3.5">
          <Sun
            className={`absolute transition-all duration-200 ${
              isDark ? 'opacity-0 rotate-45 scale-75' : 'opacity-100 rotate-0 scale-100'
            } w-3.5 h-3.5 text-[#0284c7] drop-shadow-[0_0_5px_rgba(56,189,248,0.45)]`}
          />
          <Moon
            className={`absolute transition-all duration-200 ${
              isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-45 scale-75'
            } w-3.5 h-3.5 text-[#bae6fd] drop-shadow-[0_0_6px_rgba(186,230,253,0.65)]`}
          />
        </span>
      </span>
    </button>
  );
}
