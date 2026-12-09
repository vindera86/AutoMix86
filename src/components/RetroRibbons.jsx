import React from 'react';

/**
 * Retro ribbon rail: seven parallel lines that run down the left edge of the
 * whole site. They enter at the top, bend to the right, then continue straight
 * down and fade out at the bottom, like the 70s rainbow-stripe reference.
 *
 * The layer is fixed, so the rail stays on the side of the page while the
 * catalogue scrolls. It sits behind the content column (z-index 1) and keeps
 * to the page gutter, so the panels never cut it. Only stroke-dashoffset
 * (draw-in) and a slow transform drift animate.
 */

const COLORS = [
  '#F4E8CE', // cream
  '#45B3A8', // teal
  '#AEB63F', // olive
  '#E07B39', // orange
  '#D64A3B', // red
  '#B4284F', // magenta
  '#8A3AA8', // plum
];

// Enters at the top, bends right once, then runs straight down.
const PATH = 'M8 -40 V110 Q8 168 26 190 Q44 212 44 270 V940';

export default function RetroRibbons() {
  return (
    <div className="ribbon-layer" aria-hidden="true">
      <svg
        className="ribbon-svg"
        viewBox="0 0 84 900"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <g className="ribbon-group">
          {COLORS.map((color, i) => (
            <path
              key={color}
              d={PATH}
              pathLength="1"
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              className="ribbon-path"
              style={{ '--ribbon-delay': `${160 + i * 110}ms` }}
              transform={`translate(${i * 6} 0)`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
