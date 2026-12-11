import React from 'react';

/**
 * Light depth layer behind the page.
 *
 * Two static radial glows (one warm, one cold) sit under the content in both
 * themes. They are plain gradients: no animation frames, no particles, so this
 * costs nothing while the catalogue scrolls.
 */
export default function AmbientSky({ theme }) {
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
      style={{ contain: 'strict' }}
    >
      <div
        className="absolute -left-40 -top-52 h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{
          background: isDark ? 'rgba(240,120,50,0.10)' : 'rgba(240,120,50,0.10)',
        }}
      />
      <div
        className="absolute -right-40 top-[-120px] h-[460px] w-[460px] rounded-full blur-[130px]"
        style={{
          background: isDark ? 'rgba(89,184,213,0.08)' : 'rgba(89,184,213,0.16)',
        }}
      />
    </div>
  );
}
