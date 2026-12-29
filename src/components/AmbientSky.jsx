import React from 'react';

/**
 * Light depth layer behind the page.
 *
 * Two static radial glows (one warm, one cold) sit under the content in both
 * themes. They are plain gradients: no animation frames, no particles, so this
 * costs nothing while the catalogue scrolls.
 */
export default React.memo(function AmbientSky({ theme }) {
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
      style={{ contain: 'strict' }}
    >
      {/* Мягкий край даёт радиальный градиент, а не filter: blur —
          так две большие подсветки не занимают GPU при прокрутке. */}
      <div
        className="absolute -left-40 -top-52 h-[520px] w-[520px] rounded-full"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(240,120,50,0.12) 0%, rgba(240,120,50,0.06) 42%, transparent 72%)'
            : 'radial-gradient(circle, rgba(240,120,50,0.12) 0%, rgba(240,120,50,0.06) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute -right-40 top-[-120px] h-[460px] w-[460px] rounded-full"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(89,184,213,0.10) 0%, rgba(89,184,213,0.05) 42%, transparent 72%)'
            : 'radial-gradient(circle, rgba(89,184,213,0.2) 0%, rgba(89,184,213,0.1) 42%, transparent 72%)',
        }}
      />
    </div>
  );
});
